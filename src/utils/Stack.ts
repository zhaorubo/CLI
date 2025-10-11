/**
 * 通用栈结构
 * @author Popo
 * @date 2025/10/05
 */
export class Stack<T> {
    private stack: T[] = [];

    /**
     * 推入元素到栈中
     */
    public push(item: T): void {
        this.stack.push(item);
    }

    /**
     * 从栈中弹出元素
     */
    public pop(): T | undefined {
        return this.stack.pop();
    }

    /**
     * 获取栈顶元素
     */
    public peek(): T | undefined {
        return this.stack[this.stack.length - 1];
    }

    /**
     * 清空栈
     */
    public clear(): void {
        this.stack.length = 0;
    }

    /**
     * 获取栈的深度
     */
    public size(): number {
        return this.stack.length;
    }

    /**
     * 检查是否为空栈
     */
    public isEmpty(): boolean {
        return this.stack.length === 0;
    }

    /**
     * 获取栈中所有元素的副本
     */
    public toArray(): T[] {
        return [...this.stack];
    }
}