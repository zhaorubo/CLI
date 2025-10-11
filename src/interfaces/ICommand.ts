/**
 * 命令接口定义
 * @author Popo
 * @date 2025/10/05
 */

/**
 * 基础命令接口
 */
export interface ICommand {
    command: string;
    description: string;
    onAction(): void;
    getPrompt?(): string;
}

/**
 * 嵌套命令信息接口
 */
export interface INestedCommandInfo {
    commandName: string;
    parentCommandName: string;
    commandInstance: ICommand;
    parentInstance: ICommand;
}