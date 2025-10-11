import Readline from "node:readline/promises";
import { Single } from "../decorators/core/Single.js";
import { BaseCommand } from "../commander/BaseCommand.js";
import { CLIManager } from "./CLIManager.js";

/**
 * 命令行交互管理器
 * @author Popo
 * @date 2025/10/05
 */
@Single
export class Interaction {
    public static readonly ins: Interaction;
    constructor() {
        this.rl = Readline.createInterface({
            input: process.stdin,
            output: process.stdout,
            terminal: true
        });

        // 设置全局输入处理器
        this.rl.on('line', this.handleInput.bind(this));

        this.rl.on('close', () => {
            process.exit(0);
        });
    }

    private rl: Readline.Interface;
    private command: BaseCommand | null = null;

    /** 
     * 进入交互模式
     */
    public enter(command: BaseCommand): void {
        this.command = command;
        this.rl.setPrompt(`${command.name}> `);
        this.rl.prompt();
    }

    /**
         * 处理全局readline的输入
         */
    public async handleInput(input: string): Promise<void> {
        if (!this.command) {
            return;
        }

        const trimmedInput = input.trim();

        if (!trimmedInput) {
            this.prompt();
            return;
        }

        // 尝试处理嵌套命令
        const handled = await this.handleNestedCommand(trimmedInput);

        if (!handled) {
            console.error(`未知命令: ${trimmedInput}`);
            this.prompt();
        }
    }

    protected async handleNestedCommand(input: string): Promise<boolean> {
        if (!this.command) {
            return false;
        }

        const args = input.trim().split(/\s+/);
        const commandName = args[0];

        if (!commandName) {
            return false;
        }

        // 检查是否为退出命令
        if (commandName === 'exit' || commandName === 'quit' || commandName === 'back') {
            return this.handleExit();
        }

        // 获取当前命令的嵌套子命令
        const targetCommand = this.command?.getSub(commandName);

        if (targetCommand) {
            // 检查子命令是否有其自己的子命令
            const subList = targetCommand.getSubList();

            if (subList && subList.length > 0) {
                // 子命令有子命令，需要进入其交互模式
                CLIManager.ins.commander.push(this.command);
                this.enter(targetCommand);
                await targetCommand.execute();
            } else {
                // 子命令没有子命令，直接执行后返回当前交互模式
                await targetCommand.execute();
                this.prompt();
            }

            return true;
        }

        return false;
    }

    protected handleExit(): boolean {
        const poppedCommand = CLIManager.ins.commander.pop();
        if (poppedCommand) {
            this.command?.exit();
            // 切换回父命令处理器
            this.enter(poppedCommand);
            return true;
        } else {
            // 没有父命令，直接退出程序
            this.cleanup();
            process.exit(0);
        }
    }

    public prompt(): void {
        if (this.rl) {
            this.rl.prompt();
        }
    }

    public cleanup(): void {
        if (this.rl) {
            this.rl.removeAllListeners();
            this.rl.close();
            this.command = null;
        }
    }
}