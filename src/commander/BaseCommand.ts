import { Interaction } from "../managers/Interaction.js";
import { PluginContainer } from "../plugins/PluginContainer.js";
import { CLIManager } from "../managers/CLIManager.js";

/**
 * 基础命令类
 * @author Popo
 * @date 2018/10/10
 */
export abstract class BaseCommand extends PluginContainer {
    /**
     * 命令
     */
    protected command: string = '';

    /** 
     * 命令描述
     */
    public description: string = '';

    /**
     * 命令名称
     */
    public get name(): string {
        return this.command;
    }

    /**
     * 子命令
     */
    private subList: BaseCommand[] = [];

    /**
     * 添加子命令
     */
    public addSub(command: BaseCommand): void {
        this.subList.push(command);
    }

    /**
     * 获取子命令
     */
    public getSub(command: string): BaseCommand| null {
        for (let i = 0; i < this.subList.length; i++) {
            if (this.subList[i].name === command) {
                return this.subList[i];
            }
        }
        return null;
    }
    
    /**
     * 获取所有子命令
     */
    public getSubList(): BaseCommand[] {
        return this.subList;
    }

    /** 
     * 进入交互模式
     */
    protected enterInteraction() {
        // 如果没有子命令，直接返回，不进入交互模式
        if (this.subList.length === 0) {
            console.log('该命令没有子命令，执行完成。');
            Interaction.ins.prompt();
            return;
        }
        
        // 设置当前命令为处理器
        Interaction.ins.enter(this);
    }

    /** 执行命令 */
    public async execute(): Promise<void> {
        await this.onExecute();
    }

    /**
     * 退出命令
     */
    public exit(): void {
        this.onExit();
    }

    /**
     * 触发命令
     */
    abstract onExecute(): Promise<void>;
    
    /**
     * 命令退出时
     */
    abstract onExit(): void;
}