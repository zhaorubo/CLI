# InjectCommand装饰器详解

<cite>
**本文档引用的文件**
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts)
- [Single.ts](file://src/decorators/Single.ts)
- [Commander.ts](file://src/commander/Commander.ts)
- [BaseCommand.ts](file://src/commander/commands/BaseCommand.ts)
- [CommandLoader.ts](file://src/commander/CommandLoader.ts)
</cite>

## 目录
1. [简介](#简介)
2. [核心工作原理](#核心工作原理)
3. [执行流程分析](#执行流程分析)
4. [与Commander的协作机制](#与commander的协作机制)
5. [装饰器应用示例](#装饰器应用示例)
6. [调试与常见问题](#调试与常见问题)
7. [总结](#总结)

## 简介
`@InjectCommand` 是一个类装饰器，用于在基于装饰器的CLI命令行工具中自动注册命令。它通过接收命令名称参数，在类定义时立即执行，将目标类作为单例注册到全局命令系统中。该过程发生在模块加载阶段，而非运行时命令调用阶段，确保了命令的自动发现和注册机制的高效性。

## 核心工作原理
`@InjectCommand` 装饰器的核心功能是将一个类标记为CLI命令，并将其元数据注册到全局系统中。其工作原理包含三个关键步骤：确保单例模式、注入命令属性、以及延迟注册机制。

**Section sources**
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)
- [Single.ts](file://src/decorators/Single.ts#L8-L20)

## 执行流程分析
`@InjectCommand` 的执行流程遵循严格的顺序逻辑，确保命令能够正确地被创建、配置并最终注册到CLI引擎中。

```mermaid
flowchart TD
A["@InjectCommand(command: string)"] --> B["调用 @Single 装饰器"]
B --> C["获取单例实例 commandIns"]
C --> D["设置 commandIns.command = command"]
D --> E["将 {command, instance} 推入 pendingCommands 数组"]
E --> F["返回被修饰的类"]
```

**Diagram sources**
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)
- [Single.ts](file://src/decorators/Single.ts#L8-L20)

### 单例模式保障
装饰器首先通过调用 `@Single` 装饰器确保目标类在整个应用生命周期中仅存在一个实例。`@Single` 使用一个 `Map` 结构（`classMap`）来缓存已创建的实例，并通过扩展原类的方式添加静态属性 `ins` 来访问该实例。

**Section sources**
- [Single.ts](file://src/decorators/Single.ts#L8-L20)

### 命令实例获取与属性注入
在确保单例后，装饰器通过 `ModifiedClass.ins` 获取该类的唯一实例。随后，将传入的 `command` 字符串赋值给实例的 `command` 属性，完成命令名称的绑定。

**Section sources**
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)
- [BaseCommand.ts](file://src/commander/commands/BaseCommand.ts#L4-L18)

### 延迟注册机制
由于CLI程序可能尚未初始化，装饰器不会立即向 `Commander` 注册命令。相反，它将 `{command, instance}` 对象推入一个名为 `pendingCommands` 的全局数组中，等待后续统一处理。

**Section sources**
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L4-L4)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)

## 与Commander的协作机制
`@InjectCommand` 与 `Commander` 类通过 `registerPendingCommands()` 函数实现协作。这一机制分离了命令的“声明”与“注册”阶段，是实现动态加载的关键。

```mermaid
sequenceDiagram
participant CommandLoader as CommandLoader
participant InjectCommand as @InjectCommand
participant Commander as Commander
participant Pending as pendingCommands
CommandLoader->>CommandLoader : loadAllCommands()
loop 每个命令文件
InjectCommand->>Pending : pendingCommands.push({command, instance})
end
Commander->>Commander : init()
Commander->>Commander : registerPendingCommands()
loop 遍历 pendingCommands
Commander->>Commander : Commander.addCommand(instance)
end
```

**Diagram sources**
- [Commander.ts](file://src/commander/Commander.ts#L20-L47)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L35-L42)
- [CommandLoader.ts](file://src/commander/CommandLoader.ts#L13-L39)

### 初始化流程
1.  **动态加载**: `Commander.init()` 首先调用 `CommandLoader.loadAllCommands()`。
2.  **模块导入**: `loadAllCommands()` 使用 `import()` 动态导入 `commands` 目录下的所有命令文件。
3.  **装饰器执行**: 在导入每个命令文件（如 `FileCommand.ts`）时，其类上的 `@InjectCommand` 装饰器会立即执行，将命令信息存入 `pendingCommands`。
4.  **批量注册**: `Commander.init()` 继续执行，调用 `registerPendingCommands()`，该函数遍历 `pendingCommands` 并调用 `Commander.addCommand()` 将每个命令实例正式添加到 `commander` CLI引擎中。

**Section sources**
- [Commander.ts](file://src/commander/Commander.ts#L20-L47)
- [CommandLoader.ts](file://src/commander/CommandLoader.ts#L13-L39)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L35-L42)

## 装饰器应用示例
以下是一个使用 `@InjectCommand` 的典型命令类示例：

```typescript
@InjectCommand("file")
export class FileCommand extends BaseCommand {
    action(): void {
        console.log("执行文件命令");
    }
}
```

当此文件被 `CommandLoader` 导入时，`@InjectCommand("file")` 会立即执行，`FileCommand` 类的单例实例会被创建，并将 `{ command: "file", instance: FileCommand.ins }` 存入 `pendingCommands` 数组。

**Section sources**
- [FileCommand.ts](file://src/commander/commands/FileCommand.ts#L8-L162)
- [BaseCommand.ts](file://src/commander/commands/BaseCommand.ts#L4-L18)

## 调试与常见问题
当 `@InjectCommand` 未生效时，可按以下步骤进行排查：

### 检查装饰器是否被正确导入
确保命令类文件中正确导入了装饰器：
```typescript
import { InjectCommand } from "../../decorators/InjectCommand.js";
```

### 验证TypeScript装饰器配置
检查 `tsconfig.json` 文件，确保启用了装饰器支持：
```json
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true
  }
}
```

### 确认命令文件被动态加载
检查 `CommandLoader.loadAllCommands()` 是否能正确找到并导入你的命令文件。确保文件名符合 `*Command.js` 的命名模式，且不在排除列表中。

### 检查单例实例获取
如果 `commandIns` 为 `null`，装饰器会打印错误日志。这通常意味着 `@Single` 装饰器未能正确创建实例，需检查 `Single` 装饰器的实现和调用。

**Section sources**
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)
- [CommandLoader.ts](file://src/commander/CommandLoader.ts#L13-L39)

## 总结
`@InjectCommand` 装饰器通过结合单例模式、延迟注册和动态加载机制，实现了CLI命令的自动化注册。其核心在于利用JavaScript的模块加载机制，在类定义时就完成元数据的收集，并通过 `Commander` 的初始化流程完成最终的命令绑定。这种设计模式极大地简化了命令的扩展，开发者只需关注命令逻辑的实现，而无需手动管理命令的注册过程。

**Section sources**
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)
- [Commander.ts](file://src/commander/Commander.ts#L20-L47)
- [CommandLoader.ts](file://src/commander/CommandLoader.ts#L13-L39)