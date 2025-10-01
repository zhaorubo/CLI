import { readFileSync } from "fs"
import { Command } from "commander"
import { dirname, join } from "path"
import { fileURLToPath } from "url"
import { Single } from "../decorators/Single.js"
import { BaseCommand } from "./commands/BaseCommand.js"
import { CommandLoader } from "./CommandLoader.js"
import { registerPendingCommands } from "../decorators/InjectCommand.js"

/**
 * @author Popo
 * @description 命令器
 */
@Single
export class Commander {
    public static ins: Commander;
    /**
     * @author Popo
     * @description 初始化命令器
     */
    public static async init(): Promise<void> {
        // 动态加载所有命令
        await CommandLoader.loadAllCommands();
        
        // 获取package.json内容
        const __filename = fileURLToPath(import.meta.url)
        const __dirname = dirname(__filename)
        const pkg = JSON.parse(readFileSync(join(__dirname, '../../package.json'), 'utf8'))

        // 定义CLI程序
        const program = new Command(pkg.name)
        Commander.ins.program = program;
        
        // 注册所有待注册的命令
        registerPendingCommands();

        // 自定义帮助信息
        program.on('--help', () => {
            console.log('\n运行 cli-demo -h | --help 查看命令使用。\n')
        })

        // 解析命令行参数
        try {
            program.parse(process.argv)
        } catch (error) {
            program.outputHelp()
        }
    }

    /**
     * CLI程序
     */
    private program!: Command;

    /**
     * 添加命令
     * @param command 命令
     */
    public static addCommand(command: BaseCommand): void {
        const ins = Commander.ins;
        if (!ins || !ins.program) {
            console.error('命令器未初始化，无法添加命令:', command.command);
            return;
        }
        
        ins.program
            .command(command.command)
            .description(command.description)
            .action(command.action.bind(command));
            
        console.log(`命令已添加: ${command.command}`);
    }
}