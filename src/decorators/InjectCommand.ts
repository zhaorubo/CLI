import { Commander } from "../commander/Commander.js";
import { getSingleInstance, Single } from "./Single.js";

// 存储待注册的命令
const pendingCommands: Array<{ command: string, instance: any }> = [];

/**
 * @author Popo
 * @date 2025/10/02
 * @description 注入命令
 */
export function InjectCommand(command: string): ClassDecorator {
  return function (target: any) {
    // 先应用单例装饰器
    const ModifiedClass = Single(target);

    // 获取单例实例
    const commandIns = ModifiedClass.ins;

    if(!commandIns) {
        console.error(`无法获取命令实例: ${command}`);
        return ModifiedClass;
    }

    commandIns.command = command;
    
    // 将命令添加到待注册列表
    pendingCommands.push({ command, instance: commandIns });
    console.log(`注册命令: ${command}`);
    
    return ModifiedClass;
  };
}

/**
 * 注册所有待注册的命令
 */
export function registerPendingCommands(): void {
    pendingCommands.forEach(({ command, instance }) => {
        Commander.addCommand(instance);
    });
    pendingCommands.length = 0; // 清空列表
}