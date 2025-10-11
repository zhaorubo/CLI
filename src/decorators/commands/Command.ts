import { BaseCommand } from "../../commander/BaseCommand.js";
import { INestedCommandInfo } from "../../interfaces/ICommand.js";
import { CLIManager } from "../../managers/CLIManager.js";
import { NestedCommandRegistration } from "../../types/CommandTypes.js";
import { Single } from "../core/Single.js";

/**
 * 统一命令装饰器
 * 支持主命令和嵌套命令的注册
 * @author Popo
 * @date 2025/10/05
 */

// 主命令列表
const pendingCommands: BaseCommand[] = [];

// 存储所有命令实例的映射
const instanceMap: Map<string, BaseCommand> = new Map();

// 嵌套命令关系
const registry: Map<string, string[]> = new Map();

// 添加命令关系
function addRegistry(commandName: string, parentCommandName: string) {
    if (!registry.has(parentCommandName)) {
        registry.set(parentCommandName, []);
    }
    registry.get(parentCommandName)!.push(commandName);
}

/**
 * 统一命令装饰器
 * @param name 命令名称（必传）
 * @param parent 父级命令名称（可选）
 * @param standalone 是否同时注册为独立命令（默认true）
 * @returns 装饰器函数
 */
export function Command(name: string, parent?: string, standalone: boolean = true): ClassDecorator {
    return function (target: any) {
        const ModifiedClass = Single(target);
        const ins = ModifiedClass.ins as BaseCommand;

        if (!ins) {
            return ModifiedClass;
        }

        ins['command'] = name;

        if (parent) {
            addRegistry(name, parent);

            if (standalone) {
                pendingCommands.push(ins);
            }
        } else {
            pendingCommands.push(ins);
        }

        instanceMap.set(name, ins);
        return ModifiedClass;
    };
}

/**
 * 获取待注册的命令列表
 */
export function getCommands(): BaseCommand[] {
    return pendingCommands;
}

/** 
 * 关系映射
 */
export function getRegistry(): Map<string, string[]> {
    return registry;
}