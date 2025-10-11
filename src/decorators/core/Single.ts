/**
 * 单例模式装饰器
 * 提供类的单例实现，确保每个类只有一个实例
 * 
 * 使用场景：
 * 1. 需要外部访问单例实例的类（如管理器、服务类）：
 *    @Single
 *    export class MyService {
 *        public static readonly ins: MyService; // 必须声明
 *        // ...
 *    }
 * 
 * 2. 只需内部单例管理的类（如CLI命令类）：
 *    @Command("cmd") // 或 @Command("subCmd", "parentCmd")
 *    export class MyCommand {
 *        // 无需声明 ins 属性，由装饰器内部管理
 *        // ...
 *    }
 * 
 * @author Popo
 * @date 2025/10/02
 */

// 类映射表，存储类和其单例实例的映射关系
const classMap = new Map();

/**
 * 单例装饰器接口
 */
export interface ISingletonClass<T = any> {
    new (...args: any[]): T;
    readonly ins: T;
}

/**
 * 单例模式装饰器
 * @param target 目标类
 * @returns 修改后的类，包含静态属性ins指向单例实例
 */
export function Single<T extends new (...args: any[]) => any>(target: T): T & ISingletonClass<InstanceType<T>> {
    // 创建单例实例
    if (!classMap.get(target)) {
        classMap.set(target, new target());
    }
    
    // 返回修改后的构造函数，带有静态属性 ins
    const modifiedClass = class extends target {
        static readonly ins = classMap.get(target);
    } as T & ISingletonClass<InstanceType<T>>;
    
    return modifiedClass;
}

/**
 * 获取指定类的单例实例
 * @param targetClass 目标类
 * @returns 单例实例或undefined
 */
export function getSingletonInstance<T>(targetClass: new (...args: any[]) => T): T | undefined {
    return classMap.get(targetClass);
}

/**
 * 获取所有单例实例
 * @returns 所有单例实例数组
 */
export function getAllSingletonInstances(): any[] {
    return Array.from(classMap.values());
}

/**
 * 检查类是否已有单例实例
 * @param targetClass 目标类
 * @returns 是否已有单例实例
 */
export function hasSingletonInstance(targetClass: any): boolean {
    return classMap.has(targetClass);
}

/**
 * 清理所有单例实例（主要用于测试）
 */
export function clearSingletonRegistry(): void {
    classMap.clear();
}