/**
 * 类型定义文件
 * @author Popo
 * @date 2025/10/05
 */

import { BaseCommand } from '../commander/BaseCommand.js';
import { ICommand } from '../interfaces/ICommand.js';

/**
 * 命令注册信息类型
 */
export type CommandRegistrationInfo = {
    command: string;
    instance: BaseCommand;
};

/**
 * 嵌套命令注册类型
 */
export type NestedCommandRegistration = {
    commandName: string;
    parentCommandName: string;
    commandInstance: ICommand;
};