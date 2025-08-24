import fs from "node:fs";
import path from "node:path";
import os from "node:os";

import * as core from "@actions/core";
import cli from "@kintone/plugin-packer/dist/cli";

async function main() {
  const inputDir = core.getInput("input", { required: true });
  const outputFile = core.getInput("output", { required: true });
  const ppk = core.getInput("ppk", { required: false });

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "kintone-plugin-"));

  let ppkFile: string | undefined = undefined;
  if (!ppk) {
    core.warning("No `ppk` input provided. The output file will be signed with a newly generated key.");
  } else {
    ppkFile = path.join(tempDir, "key.ppk");
  }

  try {
    await cli(inputDir, {
      ppk: ppkFile,
      out: outputFile,
    });
  } catch (error) {
    if (typeof error === "string" || error instanceof Error) {
      core.setFailed(error);
    } else {
      core.setFailed("An unknown error occurred.");
    }
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main();
