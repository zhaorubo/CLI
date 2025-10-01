import { BaseCommand } from "../commander/commands/BaseCommand.js";
const classMap = new Map();

/**
 * @author Popo
 * @date 2025/10/02
 * @description 单例模式装饰器
 */
export function Single(target: any): any {
    // 创建单例实例
    if (!classMap.get(target)) {
        classMap.set(target, new target());
    }
    
    // 返回修改后的构造函数，带有静态属性 ins
    const modifiedClass = class extends target {
        static ins = classMap.get(target);
    };
    
    return modifiedClass;
}

/**
 * 
 * @param command 命令名称
 * @returns 单例对象
 */
export function getSingleInstance(command: string): BaseCommand | null {
  if (classMap.has(command)) {
    return classMap.get(command);
  }
  return null;
}

/**
 * @returns 所有单例对象
 */
export function getInstances(): BaseCommand[] {
  return Array.from(classMap.values());
}