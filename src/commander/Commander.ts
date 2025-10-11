import { readFileSync } from "fs"
import { Command } from "commander"
import { dirname, join } from "path"
import { fileURLToPath } from "url"
import { Single } from "../decorators/core/Single.js"
import { BaseCommand } from "./BaseCommand.js"
import { getCommands, getRegistry } from "../decorators/commands/Command.js"
import { Stack } from "../utils/Stack.js"

/**
 * @author Popo
 * @description 命令器
 */
@Single
export class Commander {
    constructor() {
        this.stack = new Stack<BaseCommand>();
    }

    /**
     * CLI程序
     */
    private program!: Command;

    /**
     * 命令栈
     */
    private stack: Stack<BaseCommand>;

    /**
     * 已注册命令
     */
    private commandMap: Map<string, BaseCommand> = new Map();

    /**
     * 嵌套命令映射
     */
    private nestedMap: Map<string, BaseCommand[]> = new Map();

    /**
     * @author Popo
     * @description 初始化命令器
     */
    public async init(): Promise<void> {
        // 获取package.json内容
        const __filename = fileURLToPath(import.meta.url)
        const __dirname = dirname(__filename)
        const pkg = JSON.parse(readFileSync(join(__dirname, '../../package.json'), 'utf8'))

        // 定义CLI程序
        const program = new Command(pkg.name)
        this.program = program;

        // 注册命令
        const commands = getCommands();
        commands.forEach((instance) => {
            this.add(instance);
        });

        // 建立映射关系
        const registry = getRegistry();
        for (const [parent, commands] of registry) {
            const parentIns = this.get(parent);
            const instances: BaseCommand[] = [];
            for (const name of commands) {
                const instance = this.get(name);
                if(instance) {
                    instances.push(instance);
                }
                if(parentIns && instance) {
                    parentIns.addSub(instance);
                }
            }
            this.nestedMap.set(parent, instances);
        }

        this.start();
    }

    private start(): void {
        // 自定义帮助信息
        this.program.on('--help', () => {
            console.log('\n运行 cli-demo -h | --help 查看命令使用。\n')
        })

        // 解析命令行参数
        try {
            this.program.parse(process.argv)
        } catch (error) {
            this.program.outputHelp()
        }
    }

    /**
     * 添加命令
     * @param command 命令
     */
    public add(command: BaseCommand): void {
        if (!this.program) {
            console.error('命令器未初始化，无法添加命令:', command.name);
            return;
        }

        if (this.has(command.name)) {
            console.error('命令已存在:', command.name);
            return;
        }

        this.program
            .command(command.name)
            .description(command.description)
            .action(() => this.execute(command));

        this.commandMap.set(command['command'], command);
    }

    /**
     * 获取实例
     */
    public get(command: string): BaseCommand | undefined {
        return this.commandMap.get(command);
    }

    /**
     * 是否存在命令
     */
    public has(command: string): boolean {
        return this.commandMap.has(command);
    }

    /**
     * 获取全部命令
     */
    public getAll(): BaseCommand[] {
        return Array.from(this.commandMap.values());
    }

    /**
     * 从栈中弹出一个命令
     */
    public pop(): BaseCommand | undefined {
        return this.stack.pop();
    }

    /** 推入命令到栈中 */
    public push(command: BaseCommand): void {
        this.stack.push(command);
    }

    /**
     * 中断执行
     */
    public interrupt(): void {
    }

    /**
     * 执行命令
     */
    public async execute(command: BaseCommand): Promise<void> {
        this.stack.push(command);
        await command.onExecute();
        this.stack.pop();
    }
}