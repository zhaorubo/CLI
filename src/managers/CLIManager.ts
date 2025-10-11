import { Commander } from "../commander/Commander.js";
import { CommandLoader } from "../commander/CommandLoader.js";
import { Single } from "../decorators/core/Single.js";
import { getCommands } from "../decorators/commands/Command.js";

/**
 * @author Popo
 * @date 2025/10/05
 * @description 初始化管理
 */
@Single
export class CLIManager {
    public static readonly ins: CLIManager;
    constructor() {
        this.commander = new Commander();
    }

    /** 命令器 */
    public readonly commander: Commander;

    /**
     * CLI初始化
     */
    public static async init(): Promise<void> {
        const ins = CLIManager.ins;
        
        // 动态加载所有命令
        await CommandLoader.loadAllCommands();
        // 初始化命令器
        await ins.commander.init();
    }
}
