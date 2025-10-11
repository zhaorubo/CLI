#!/usr/bin/env node
import { Commander } from "./commander/Commander.js";
import { CLIManager } from "./managers/CLIManager.js";

/**
 * 初始化
 */
(async () => {
    // await Commander.init();
    await CLIManager.init();
})();
