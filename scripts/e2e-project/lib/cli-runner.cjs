"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

function safeRmSync(targetPath) {
  if (!targetPath) return;
  try {
    fs.rmSync(targetPath, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 });
  } catch {
    // Guard lingering Windows/AV file locks on temp cleanup
  }
}

const SECRET_PATTERNS = [
  { name: "Google/Firebase API key", re: /\bAIza[0-9A-Za-z_-]{35,}/ },
  { name: "Razorpay live key", re: /\brzp_live_[0-9A-Za-z]+\b/ },
  { name: "Private key PEM", re: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: "Firebase service account key", re: /"type"\s*:\s*"service_account"[\s\S]{0,400}"private_key"/ },
];

function runCmd(command, args, options = {}) {
  const res = spawnSync(command, args, {
    cwd: options.cwd || process.cwd(),
    env: options.env ? { ...process.env, ...options.env } : process.env,
    encoding: "utf8",
    timeout: options.timeoutMs || 120000,
    shell: Boolean(options.shell),
    windowsHide: true,
  });
  return {
    status: res.status === null ? 1 : res.status,
    stdout: res.stdout || "",
    stderr: res.stderr || "",
    error: res.error ? res.error.message : null,
  };
}

function runNpm(args, options = {}) {
  const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
  return runCmd(npmCmd, args, { ...options, shell: process.platform === "win32" });
}

function runPython(args, options = {}) {
  const env = { PYTHONDONTWRITEBYTECODE: "1", ...(options.env || {}) };
  return runCmd("python", args, { ...options, env });
}

function walkFiles(dirPath, filterFn = null, out = []) {
  if (!fs.existsSync(dirPath)) return out;
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "__pycache__" || entry.name === ".pytest_cache") {
      continue;
    }
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, filterFn, out);
    } else if (!filterFn || filterFn(full)) {
      out.push(full);
    }
  }
  return out;
}

function parsePyprojectScripts(pyprojectText) {
  const scripts = [];
  const sectionMatch = pyprojectText.match(/\[project\.scripts\]([\s\S]*?)(?:\r?\n\[|$)/);
  if (!sectionMatch) return scripts;
  for (const line of sectionMatch[1].split(/\r?\n/)) {
    const clean = line.replace(/#.*$/, "").trim();
    if (!clean) continue;
    const m = clean.match(/^([A-Za-z0-9_.-]+)\s*=\s*["']([^"']+)["']/);
    if (m) {
      const [modPath, fnName] = m[2].split(":");
      scripts.push({ name: m[1], module: modPath, func: fnName || "main" });
    }
  }
  return scripts;
}

function discoverPythonPackageAt(pkgRoot, name = path.basename(pkgRoot)) {
  if (!fs.existsSync(pkgRoot)) return null;

  const pyprojectPath = path.join(pkgRoot, "pyproject.toml");
  const setupPyPath = path.join(pkgRoot, "setup.py");
  const srcDir = path.join(pkgRoot, "src");
  const testsDir = path.join(pkgRoot, "tests");
  const pythonPath = fs.existsSync(srcDir) ? srcDir : pkgRoot;

  let moduleName = null;
  let scriptEntry = null;
  if (fs.existsSync(pyprojectPath)) {
    const pyproject = fs.readFileSync(pyprojectPath, "utf8");
    const parsedScripts = parsePyprojectScripts(pyproject);
    if (parsedScripts.length > 0) {
      scriptEntry = parsedScripts[0];
      moduleName = parsedScripts[0].module.split(".")[0];
    }
  }

  if (!moduleName && fs.existsSync(pythonPath)) {
    for (const d of fs.readdirSync(pythonPath, { withFileTypes: true })) {
      if (!d.isDirectory() || d.name.startsWith(".") || d.name === "tests" || d.name === "__pycache__") continue;
      if (
        fs.existsSync(path.join(pythonPath, d.name, "__main__.py")) ||
        fs.existsSync(path.join(pythonPath, d.name, "cli.py")) ||
        fs.existsSync(path.join(pythonPath, d.name, "__init__.py"))
      ) {
        moduleName = d.name;
        break;
      }
    }
  }

  let topLevelModule = null;
  if (!moduleName && fs.existsSync(pythonPath)) {
    const topPy = fs
      .readdirSync(pythonPath, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".py") && !e.name.startsWith("test_") && e.name !== "setup.py")
      .map((e) => e.name);
    const preferred = topPy.find((f) => /(?:cli|main|community_tools|__main__)\.py$/i.test(f)) || topPy[0];
    if (preferred) {
      topLevelModule = preferred.replace(/\.py$/i, "");
    }
  }

  let invokeModule = null;
  if (moduleName) {
    const hasMain = fs.existsSync(path.join(pythonPath, moduleName, "__main__.py"));
    const hasCliMod = fs.existsSync(path.join(pythonPath, moduleName, "cli.py"));
    invokeModule = hasMain ? moduleName : hasCliMod ? `${moduleName}.cli` : moduleName;
  } else if (topLevelModule) {
    invokeModule = topLevelModule;
  }

  const testFiles = fs.existsSync(testsDir)
    ? walkFiles(testsDir, (f) => f.endsWith(".py"))
    : walkFiles(pkgRoot, (f) => path.basename(f).startsWith("test_") && f.endsWith(".py"));

  return {
    name,
    pkgRoot,
    pythonPath,
    moduleName: moduleName || topLevelModule,
    invokeModule,
    scriptEntry,
    testsDir: fs.existsSync(testsDir) ? testsDir : pkgRoot,
    hasManifest: fs.existsSync(pyprojectPath) || fs.existsSync(setupPyPath),
    hasReadme: fs.existsSync(path.join(pkgRoot, "README.md")),
    hasLicense: fs.existsSync(path.join(pkgRoot, "LICENSE")),
    hasSrcOrPkg: Boolean(moduleName || topLevelModule),
    hasTests: testFiles.length > 0,
    testFiles,
  };
}

function discoverEndpointRadarCli(repoRoot) {
  const pkgRoot = path.join(repoRoot, "open-source", "endpointradar-edr");
  const info = discoverPythonPackageAt(pkgRoot, "endpointradar-edr");
  if (!info) return { exists: false, pkgRoot };
  return { exists: true, ...info };
}

function discoverCommunityTools(repoRoot) {
  const dir = path.join(repoRoot, "open-source", "community-tools");
  if (!fs.existsSync(dir)) {
    return { exists: false, dir, pythonPackages: [], nodePackages: [], pyFiles: [], mjsFiles: [], testFiles: [] };
  }

  const allFiles = walkFiles(dir);
  const pyFiles = allFiles.filter((f) => f.endsWith(".py") && !path.basename(f).startsWith("test_"));
  const mjsFiles = allFiles.filter((f) => /\.(?:mjs|cjs|js)$/i.test(f) && !/\.test\.(?:mjs|cjs|js)$/i.test(f));
  const testFiles = allFiles.filter(
    (f) =>
      f.includes(`${path.sep}tests${path.sep}`) ||
      path.basename(f).startsWith("test_") ||
      /\.test\.(?:mjs|cjs|js)$/i.test(f)
  );

  const pythonPackages = [];
  const nodePackages = [];

  function inspectNodePackage(pkgRoot, pkgName) {
    const pkgJsonPath = path.join(pkgRoot, "package.json");
    let pkgJson = null;
    if (fs.existsSync(pkgJsonPath)) {
      try {
        pkgJson = JSON.parse(fs.readFileSync(pkgJsonPath, "utf8"));
      } catch {
        pkgJson = null;
      }
    }
    const testsDir = path.join(pkgRoot, "tests");
    const nodeTestFiles = fs.existsSync(testsDir)
      ? walkFiles(testsDir, (f) => /\.test\.(?:mjs|cjs|js)$/i.test(f))
      : walkFiles(pkgRoot, (f) => /\.test\.(?:mjs|cjs|js)$/i.test(f));
    let entryScript = null;
    if (pkgJson) {
      if (typeof pkgJson.bin === "string") entryScript = pkgJson.bin;
      else if (pkgJson.bin && typeof pkgJson.bin === "object") entryScript = Object.values(pkgJson.bin)[0] || null;
      if (!entryScript && typeof pkgJson.main === "string") entryScript = pkgJson.main;
    }
    if (!entryScript) {
      const candidates = walkFiles(pkgRoot, (f) => /(?:cli|main)\.(?:mjs|cjs|js)$/i.test(f));
      if (candidates.length > 0) entryScript = path.relative(pkgRoot, candidates[0]);
    }
    if (pkgJson || nodeTestFiles.length > 0) {
      nodePackages.push({
        name: pkgJson?.name || pkgName,
        pkgRoot,
        entryScript: entryScript ? path.resolve(pkgRoot, entryScript) : null,
        testFiles: nodeTestFiles,
        hasTests: nodeTestFiles.length > 0,
        hasTestScript: Boolean(pkgJson?.scripts?.test),
      });
    }
  }

  // 1. Discover immediate sub-packages under open-source/community-tools/*
  const skipDirs = new Set(["tests", "src", "ci", "docs", "node_modules", "__pycache__", ".pytest_cache"]);
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".") || skipDirs.has(entry.name)) continue;
    const subRoot = path.join(dir, entry.name);
    const hasPyManifestOrSrc =
      fs.existsSync(path.join(subRoot, "pyproject.toml")) ||
      fs.existsSync(path.join(subRoot, "setup.py")) ||
      (fs.existsSync(path.join(subRoot, "src")) && walkFiles(path.join(subRoot, "src"), (f) => f.endsWith(".py")).length > 0) ||
      walkFiles(subRoot, (f) => f.endsWith(".py")).length > 0;
    const hasNodePkg =
      fs.existsSync(path.join(subRoot, "package.json")) ||
      walkFiles(subRoot, (f) => /\.test\.(?:mjs|cjs|js)$/i.test(f)).length > 0;

    if (hasPyManifestOrSrc) {
      const pyPkg = discoverPythonPackageAt(subRoot, entry.name);
      if (pyPkg && (pyPkg.hasSrcOrPkg || pyPkg.hasTests)) pythonPackages.push(pyPkg);
    }
    if (hasNodePkg) {
      inspectNodePackage(subRoot, entry.name);
    }
  }

  // 2. Also support flat / single-package community-tools/ layout (e.g. src/ or top-level .py directly in community-tools/)
  const topPyFiles = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith(".py"))
    .map((e) => path.join(dir, e.name));
  const directSrc = path.join(dir, "src");
  const directTests = path.join(dir, "tests");
  const hasDirectPy =
    topPyFiles.length > 0 ||
    (fs.existsSync(directSrc) && walkFiles(directSrc, (f) => f.endsWith(".py")).length > 0) ||
    (fs.existsSync(directTests) && walkFiles(directTests, (f) => f.endsWith(".py")).length > 0);
  if (hasDirectPy) {
    const directPkg = discoverPythonPackageAt(dir, "community-tools");
    if (directPkg && (directPkg.hasSrcOrPkg || (pythonPackages.length === 0 && directPkg.hasTests))) {
      pythonPackages.push(directPkg);
    }
  }
  if (fs.existsSync(path.join(dir, "package.json"))) {
    inspectNodePackage(dir, "community-tools");
  }

  const cliScript =
    pyFiles.find((f) => /(?:cli|main|community_tools|__main__)\.py$/i.test(f)) || pyFiles[0] || null;

  return {
    exists: true,
    dir,
    hasReadme: fs.existsSync(path.join(dir, "README.md")),
    hasLicense: fs.existsSync(path.join(dir, "LICENSE")),
    pyFiles,
    mjsFiles,
    testFiles,
    cliScript,
    pythonPackages,
    nodePackages,
  };
}

const PREFERRED_SCAN_SUBCOMMANDS = ["scan", "posture", "check", "inspect", "collect", "audit", "analyze"];
const POSITIONAL_TARGET_NOUNS_RE = /^(?:target(?:_?dir|_?path)?|path|dir|directory|root|input)$/i;

function parseRootHelpSubcommands(helpText) {
  const txt = String(helpText || "");
  const found = [];
  const addCmd = (raw) => {
    const cmd = String(raw || "").trim();
    if (!cmd || cmd === "help" || cmd.startsWith("-") || POSITIONAL_TARGET_NOUNS_RE.test(cmd)) return;
    if (!found.includes(cmd)) found.push(cmd);
  };

  // Strip flag-value choice braces like `-f {json,sarif,text}`, `[-f {json,text} | -q]`, or `--format={json,text}`
  const stripped = txt.replace(/(?:^|[\s\[(|])--?[A-Za-z0-9_-]+(?:=|\s+)\{[^}]+\}/g, " ");

  // 1. Match argparse subparser choice lists like `{scan,processes,network}`
  for (const m of stripped.matchAll(/(?:^|[\s\]])\{([a-z][a-z0-9_-]*(?:\s*,\s*[a-z][a-z0-9_-]*)*)\}(?=[\s.]|$)/g)) {
    for (const part of m[1].split(",")) addCmd(part);
  }

  // 2. Match indented subcommand definitions strictly inside subcommand/command/positional sections
  let section = "";
  for (const line of txt.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    if (/^(?:positional arguments|subcommands|commands|available commands)\s*:$/i.test(trimmed)) {
      section = "commands";
      continue;
    }
    if (/^(?:options|optional arguments|flags|usage)\s*:/i.test(trimmed)) {
      section = "options";
      continue;
    }
    if (!/^\s/.test(line) && /:$/.test(trimmed)) {
      section = "other";
      continue;
    }
    if (section === "commands") {
      const braceLine = trimmed.match(/^\{([a-z][a-z0-9_-]*(?:\s*,\s*[a-z][a-z0-9_-]*)*)\}$/);
      if (braceLine) {
        for (const part of braceLine[1].split(",")) addCmd(part);
        continue;
      }
      const cmdLine = line.match(/^\s{2,}([a-z][a-z0-9_-]{1,24})(?:\s{2,}.*|\s*)$/);
      if (cmdLine) addCmd(cmdLine[1]);
    }
  }

  // Prioritize scan-like subcommand at index 0
  const preferred = PREFERRED_SCAN_SUBCOMMANDS.filter((c) => found.includes(c));
  const rest = found.filter((c) => !preferred.includes(c));
  return [...preferred, ...rest];
}

function parseCliHelpFlags(helpText, subcommandName = null) {
  const txt = String(helpText || "");
  const hasJsonFlag = /(?:^|[\s,\[(|])--json\b/.test(txt);
  const hasFormatFlag = /(?:^|[\s,\[(|])--format\b/.test(txt);
  const hasNoSaveFlag = /(?:^|[\s,\[(|])--no-save\b/.test(txt);
  const hasQuietFlag = /(?:^|[\s,\[(|])(?:--quiet|-q)\b/.test(txt);
  const pathFlag =
    ["--target", "--path", "--dir", "--root", "--input"].find((f) =>
      new RegExp(`(?:^|[\\s,\\[(|])${f}\\b`).test(txt)
    ) || null;

  let positionalTarget = null;
  if (!pathFlag) {
    let section = "";
    for (const line of txt.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (/^positional arguments\s*:$/i.test(trimmed)) {
        section = "positional";
        continue;
      }
      if (/^(?:options|optional arguments|flags)\s*:$/i.test(trimmed)) {
        section = "options";
        continue;
      }
      if (!/^\s/.test(line) && /:$/.test(trimmed)) {
        section = "other";
        continue;
      }
      if (section === "positional") {
        const m = line.match(/^\s{2,}(<?[a-zA-Z_][a-zA-Z0-9_-]*>?)(?:\s{2,}.*|\s*)$/);
        if (m) {
          const tok = m[1].replace(/^<|>$/g, "");
          if (
            tok !== subcommandName &&
            /^(?:target(?:_?dir|_?path)?|path|dir|directory|root|input)$/i.test(tok)
          ) {
            positionalTarget = tok;
            break;
          }
        }
      }
    }

    if (!positionalTarget) {
      const usageBlock = txt.match(/usage:\s*([\s\S]*?)(?:\r?\n\r?\n|\r?\n(?:positional|options|optional|$))/i);
      if (usageBlock) {
        const cleanedUsage = usageBlock[1]
          .replace(/\[[^\]]*\]/g, " ")
          .replace(/--?[A-Za-z0-9_-]+(?:\s+(?:<[^>]+>|[A-Z0-9_]+|\{[^}]+\}))?/g, " ");
        for (const tokRaw of cleanedUsage.split(/\s+/)) {
          const tok = tokRaw.replace(/^<|>$/g, "");
          if (
            tok &&
            tok !== subcommandName &&
            /^(?:target(?:_?dir|_?path)?|path|dir|directory|root|input)$/i.test(tok)
          ) {
            positionalTarget = tok;
            break;
          }
        }
      }
    }
  }

  let quietMutexWithFormat = false;
  const usageSectionMatch = txt.match(/usage:\s*([\s\S]*?)(?:\r?\n\r?\n|\r?\n(?:positional|options|optional|$))/i);
  if (usageSectionMatch) {
    for (const grp of usageSectionMatch[1].matchAll(/[\[(]([^\]()]*\|[^\]()]*)[\])]/g)) {
      const g = grp[1];
      if (/(?:^|[\s|])(?:--quiet|-q)\b/.test(g) && /(?:^|[\s|])(?:--json|--format|-f)\b/.test(g)) {
        quietMutexWithFormat = true;
        break;
      }
    }
  }

  return {
    subcommands: [],
    hasJsonFlag,
    hasFormatFlag,
    hasNoSaveFlag,
    hasQuietFlag,
    quietMutexWithFormat,
    pathFlag,
    positionalTarget,
  };
}

function getEdrCliInspection(ctx, repoRoot) {
  if (ctx && ctx._edrInspection) {
    return ctx._edrInspection;
  }
  const cli = (ctx && ctx.edrCli) || discoverEndpointRadarCli(repoRoot);
  if (ctx) ctx.edrCli = cli;

  if (!cli.exists || !cli.invokeModule) {
    const res = { ok: false, cli, error: "EndpointRadar EDR package not discovered", flags: parseCliHelpFlags("") };
    if (ctx) ctx._edrInspection = res;
    return res;
  }

  const env = { PYTHONPATH: cli.pythonPath };
  const rootHelpRes = runPython(["-m", cli.invokeModule, "--help"], { cwd: cli.pkgRoot, env });
  if (rootHelpRes.status !== 0) {
    const res = {
      ok: false,
      cli,
      rootHelpRes,
      error: `EDR CLI --help exited ${rootHelpRes.status}: ${rootHelpRes.stderr || rootHelpRes.stdout}`,
      flags: parseCliHelpFlags(""),
    };
    if (ctx) ctx._edrInspection = res;
    return res;
  }

  const rootText = `${rootHelpRes.stdout}\n${rootHelpRes.stderr}`;
  const subcommands = parseRootHelpSubcommands(rootText);
  const primarySubcommand = subcommands[0] || null;

  let subHelpRes = null;
  let subText = "";
  if (primarySubcommand) {
    subHelpRes = runPython(["-m", cli.invokeModule, primarySubcommand, "--help"], { cwd: cli.pkgRoot, env });
    if (subHelpRes.status === 0) {
      subText = `${subHelpRes.stdout}\n${subHelpRes.stderr}`;
    }
  }

  const rootFlags = parseCliHelpFlags(rootText, primarySubcommand);
  const subFlags = subText ? parseCliHelpFlags(subText, primarySubcommand) : null;
  const flags = {
    subcommands,
    primarySubcommand,
    hasJsonFlag: Boolean(subFlags ? subFlags.hasJsonFlag || rootFlags.hasJsonFlag : rootFlags.hasJsonFlag),
    hasFormatFlag: Boolean(subFlags ? subFlags.hasFormatFlag || rootFlags.hasFormatFlag : rootFlags.hasFormatFlag),
    hasNoSaveFlag: Boolean(subFlags ? subFlags.hasNoSaveFlag || rootFlags.hasNoSaveFlag : rootFlags.hasNoSaveFlag),
    hasQuietFlag: Boolean(subFlags ? subFlags.hasQuietFlag || rootFlags.hasQuietFlag : rootFlags.hasQuietFlag),
    quietMutexWithFormat: Boolean(
      subFlags ? subFlags.quietMutexWithFormat || rootFlags.quietMutexWithFormat : rootFlags.quietMutexWithFormat
    ),
    pathFlag: (subFlags && subFlags.pathFlag) || rootFlags.pathFlag || null,
    positionalTarget: (subFlags && subFlags.positionalTarget) || (!subFlags ? rootFlags.positionalTarget : null),
  };

  const combinedText = `${rootText}\n${subText}`.trim();
  const result = {
    ok: true,
    cli,
    rootHelpRes,
    subHelpRes,
    rootText,
    subText,
    text: combinedText,
    flags,
  };
  if (ctx) {
    ctx._edrInspection = result;
    ctx.edrCliHelp = { text: combinedText, rootText, subText, flags };
  }
  return result;
}

function buildEdrScanArgs(cli, flags, targetDir = null) {
  const args = ["-m", cli.invokeModule];
  const subcmd = flags.primarySubcommand || (flags.subcommands && flags.subcommands[0]) || null;
  if (subcmd) args.push(subcmd);
  if (flags.hasJsonFlag) args.push("--json");
  else if (flags.hasFormatFlag) args.push("--format", "json");
  if (flags.hasNoSaveFlag) args.push("--no-save");
  if (flags.hasQuietFlag && !((flags.hasJsonFlag || flags.hasFormatFlag) && flags.quietMutexWithFormat)) {
    args.push("--quiet");
  }
  if (targetDir) {
    if (flags.pathFlag) args.push(flags.pathFlag, targetDir);
    else if (flags.positionalTarget) args.push(targetDir);
  }
  return args;
}

function runPythonTests(targetDir, pythonPathEntries = [], basetempDir = null, cwdOverride = null) {
  const existingPyPath = process.env.PYTHONPATH ? [process.env.PYTHONPATH] : [];
  const mergedPyPath = [...pythonPathEntries, ...existingPyPath].filter(Boolean).join(path.delimiter);
  const env = mergedPyPath ? { PYTHONPATH: mergedPyPath } : {};
  const cwd = cwdOverride || targetDir;

  const pytestArgs = ["-m", "pytest", targetDir, "-q", "-p", "no:cacheprovider"];
  if (basetempDir) {
    pytestArgs.push("--basetemp", basetempDir);
  }
  const pytestRes = runPython(pytestArgs, { cwd, env });
  const pytestCombined = `${pytestRes.stdout}\n${pytestRes.stderr}`;
  if (pytestRes.status === 0 && !/no tests ran|collected 0 items/i.test(pytestCombined)) {
    return { runner: "pytest", ...pytestRes };
  }
  if (/No module named pytest/i.test(pytestRes.stderr)) {
    const candidateTestsDir = path.join(targetDir, "tests");
    let testDirs = [];
    if (fs.existsSync(candidateTestsDir) && walkFiles(candidateTestsDir, (f) => f.endsWith(".py")).length > 0) {
      testDirs = [candidateTestsDir];
    } else {
      const discoveredTestFiles = walkFiles(targetDir, (f) => path.basename(f).startsWith("test_") && f.endsWith(".py"));
      const uniqueDirs = [...new Set(discoveredTestFiles.map((f) => path.dirname(f)))];
      testDirs = uniqueDirs.length > 0 ? uniqueDirs : [targetDir];
    }

    let totalTestsRun = 0;
    let combinedStdout = "";
    let combinedStderr = "";
    for (const testsDir of testDirs) {
      const unitRes = runPython(["-m", "unittest", "discover", "-s", testsDir, "-t", testsDir], { cwd: testsDir, env });
      const unitCombined = `${unitRes.stdout}\n${unitRes.stderr}`;
      combinedStdout += unitRes.stdout;
      combinedStderr += unitRes.stderr;
      const ranMatch = unitCombined.match(/Ran\s+(\d+)\s+tests?/i);
      const ranHere = ranMatch ? Number(ranMatch[1]) : 0;
      totalTestsRun += ranHere;
      if (unitRes.status !== 0) {
        return {
          runner: "unittest",
          ...unitRes,
          stdout: combinedStdout,
          stderr: combinedStderr,
          testsRun: totalTestsRun,
        };
      }
    }
    if (totalTestsRun === 0) {
      return {
        runner: "unittest",
        status: 1,
        stdout: combinedStdout,
        stderr: combinedStderr + "\nunittest discover ran 0 tests (failing zero-test guard).",
        testsRun: 0,
      };
    }
    return { runner: "unittest", status: 0, stdout: combinedStdout, stderr: combinedStderr, testsRun: totalTestsRun };
  }
  return { runner: "pytest", ...pytestRes, status: pytestRes.status !== 0 ? pytestRes.status : 1 };
}

function runNodePackageTests(nodePkg) {
  if (!nodePkg || !nodePkg.hasTests || nodePkg.testFiles.length === 0) {
    return { runner: "node:test", status: 1, stdout: "", stderr: "No node test files found" };
  }
  const res = runCmd(process.execPath, ["--test", ...nodePkg.testFiles], { cwd: nodePkg.pkgRoot });
  const combined = `${res.stdout}\n${res.stderr}`;
  const countMatch = combined.match(/#\s*tests\s+(\d+)/i);
  const testsRun = countMatch ? Number(countMatch[1]) : null;
  if (res.status !== 0 || testsRun === 0) {
    return {
      runner: "node:test",
      ...res,
      status: res.status !== 0 ? res.status : 1,
      testsRun: testsRun ?? 0,
    };
  }
  return { runner: "node:test", testsRun, ...res };
}

function auditRepoR6(repoRoot) {
  const pkgPath = path.join(repoRoot, "package.json");
  let pkg = null;
  let pkgError = null;
  try {
    pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
  } catch (err) {
    pkgError = err.message;
  }

  const gitignorePath = path.join(repoRoot, ".gitignore");
  const vercelignorePath = path.join(repoRoot, ".vercelignore");
  const gitignoreText = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, "utf8") : "";
  const vercelignoreText = fs.existsSync(vercelignorePath) ? fs.readFileSync(vercelignorePath, "utf8") : "";

  const publishConfigIssues = [];
  if (pkg) {
    if (pkg.private !== true) publishConfigIssues.push('package.json "private" is not true');
    if (pkg.publishConfig) publishConfigIssues.push("package.json contains publishConfig");
    for (const [k, v] of Object.entries(pkg.scripts || {})) {
      if (/\b(?:npm\s+publish|twine\s+upload|gh\s+release\s+create|vercel\s+--prod)\b/i.test(String(v))) {
        publishConfigIssues.push(`package.json script "${k}" contains publish/deploy command`);
      }
    }
  } else {
    publishConfigIssues.push(`Unable to parse package.json: ${pkgError}`);
  }

  const forbiddenFiles = [];
  for (const checkRel of [".pypirc", "vercel.json", ".vercel"]) {
    const full = path.join(repoRoot, checkRel);
    if (fs.existsSync(full)) {
      // vercel.json is only an issue if it contains deploy hooks or explicit publish triggers
      if (checkRel === "vercel.json") {
        const txt = fs.readFileSync(full, "utf8");
        if (/deployHook/i.test(txt)) forbiddenFiles.push(checkRel);
      } else {
        forbiddenFiles.push(checkRel);
      }
    }
  }

  const npmrcPath = path.join(repoRoot, ".npmrc");
  if (fs.existsSync(npmrcPath)) {
    const npmrc = fs.readFileSync(npmrcPath, "utf8");
    if (/_authToken/i.test(npmrc)) forbiddenFiles.push(".npmrc (_authToken)");
  }

  // Check open-source/ and public/ for secret patterns, .env files, or .pypirc
  const secretHits = [];
  for (const sub of ["open-source", "public"]) {
    const subDir = path.join(repoRoot, sub);
    if (!fs.existsSync(subDir)) continue;
    for (const f of walkFiles(subDir)) {
      const base = path.basename(f);
      if (/^\.env/i.test(base) || base === ".pypirc" || base === ".npmrc") {
        forbiddenFiles.push(path.relative(repoRoot, f));
        continue;
      }
      if (!/\.(?:py|js|cjs|mjs|ts|tsx|json|md|txt|toml|yml|yaml|sh|ps1)$/i.test(base)) continue;
      const stat = fs.statSync(f);
      if (stat.size > 512 * 1024) continue;
      const content = fs.readFileSync(f, "utf8");
      for (const pat of SECRET_PATTERNS) {
        if (pat.re.test(content)) {
          secretHits.push({ file: path.relative(repoRoot, f), pattern: pat.name });
        }
      }
    }
  }

  return {
    publishConfigIssues,
    forbiddenFiles,
    secretHits,
    gitignoreHasRequiredExclusions:
      /Recon-main/i.test(gitignoreText) &&
      /\*\.xlsx/.test(gitignoreText) &&
      /clients/i.test(gitignoreText) &&
      /docs\/security/i.test(gitignoreText) &&
      /\.env/.test(gitignoreText),
    vercelignoreExcludesVideo: /(?:^|\r?\n)\/?video\/?(?:\r?\n|$)/i.test(vercelignoreText),
    hasRootLicense: fs.existsSync(path.join(repoRoot, "LICENSE")) && fs.statSync(path.join(repoRoot, "LICENSE")).size > 40,
    hasRootReadme: fs.existsSync(path.join(repoRoot, "README.md")) && fs.statSync(path.join(repoRoot, "README.md")).size > 100,
  };
}

module.exports = {
  safeRmSync,
  runCmd,
  runNpm,
  runPython,
  walkFiles,
  discoverEndpointRadarCli,
  discoverCommunityTools,
  parseRootHelpSubcommands,
  parseCliHelpFlags,
  getEdrCliInspection,
  buildEdrScanArgs,
  runPythonTests,
  runNodePackageTests,
  auditRepoR6,
};
