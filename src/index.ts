#!/usr/bin/env node
import { Commander } from "./commander/Commander.js";

/**
 * 初始化
 */
(async () => {
    await Commander.init();
})();
