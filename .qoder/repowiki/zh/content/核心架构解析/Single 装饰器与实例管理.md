# Single 装饰器与实例管理

<cite>
**本文档引用文件**  
- [Single.ts](file://src/decorators/Single.ts)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts)
- [Commander.ts](file://src/commander/Commander.ts)
- [BaseCommand.ts](file://src/commander/commands/BaseCommand.ts)
- [FileCommand.ts](file://src/commander/commands/FileCommand.ts)
- [CommandLoader.ts](file://src/commander/CommandLoader.ts)
- [README.md](file://README.md)
</cite>

## 目录
1. [简介](#简介)
2. [项目结构](#项目结构)
3. [核心组件](#核心组件)
4. [架构概述](#架构概述)
5. [详细组件分析](#详细组件分析)
6. [依赖分析](#依赖分析)
7. [性能考虑](#性能考虑)
8. [故障排除指南](#故障排除指南)
9. [结论](#结论)

## 简介
Single 装饰器是 PUtil CLI 工具中的核心设计模式实现，用于确保类的单例行为。通过 Map 缓存机制，该装饰器拦截类的构造函数调用，在首次实例化时创建对象并存储于全局 `classMap` 中，后续调用直接返回已有实例。结合 `@InjectCommand` 装饰器，命令系统保证每个命令类仅存在一个实例，从而实现高效的依赖管理和内存控制。

## 项目结构
PUtil CLI 项目采用模块化设计，主要分为命令管理、装饰器机制和命令实现三大模块。

```mermaid
graph TB
subgraph "装饰器模块"
Single[Single.ts]
InjectCommand[InjectCommand.ts]
end
subgraph "命令管理模块"
Commander[Commander.ts]
CommandLoader[CommandLoader.ts]
end
subgraph "命令实现模块"
BaseCommand[BaseCommand.ts]
FileCommand[FileCommand.ts]
end
Single --> InjectCommand
InjectCommand --> Commander
CommandLoader --> Commander
BaseCommand --> FileCommand
FileCommand --> InjectCommand
```

**图示来源**  
- [Single.ts](file://src/decorators/Single.ts#L1-L39)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L1-L42)
- [Commander.ts](file://src/commander/Commander.ts#L1-L88)
- [CommandLoader.ts](file://src/commander/CommandLoader.ts#L1-L40)
- [BaseCommand.ts](file://src/commander/commands/BaseCommand.ts#L1-L18)
- [FileCommand.ts](file://src/commander/commands/FileCommand.ts#L1-L162)

**本节来源**  
- [README.md](file://README.md#L0-L79)

## 核心组件
Single 装饰器通过拦截类构造过程实现单例模式，`InjectCommand` 则在此基础上完成命令注册。`Commander` 类本身也被 `@Single` 装饰，确保其全局唯一性。`CommandLoader` 动态加载所有命令文件，触发装饰器执行流程。

**本节来源**  
- [Single.ts](file://src/decorators/Single.ts#L8-L20)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)
- [Commander.ts](file://src/commander/Commander.ts#L0-L88)

## 架构概述
系统启动时，`index.ts` 调用 `Commander.init()`，触发 `CommandLoader.loadAllCommands()` 动态导入所有命令文件。每个命令类上的 `@InjectCommand` 装饰器被激活，内部调用 `Single` 装饰器确保该命令类仅有一个实例。实例被加入待注册列表，最终由 `registerPendingCommands()` 统一注册到 `Commander` 实例中。

```mermaid
sequenceDiagram
participant Main as index.ts
participant Commander as Commander
participant Loader as CommandLoader
participant Inject as InjectCommand
participant Single as Single
participant Map as classMap
Main->>Commander : init()
Commander->>Loader : loadAllCommands()
Loader->>FileCommand : import
FileCommand->>Inject : @InjectCommand("file")
Inject->>Single : Single(FileCommand)
Single->>Map : 检查是否存在实例
alt 实例不存在
Single->>Single : new FileCommand()
Single->>Map : 存储实例
end
Single-->>Inject : 返回修饰类
Inject->>Inject : 设置 command 属性
Inject->>pendingCommands : 添加到待注册列表
Inject-->>FileCommand : 完成装饰
Loader-->>Commander : 所有命令加载完成
Commander->>registerPendingCommands : 执行注册
registerPendingCommands->>Commander : addCommand(instance)
Commander->>program : 注册 CLI 命令
```

**图示来源**  
- [index.ts](file://src/index.ts#L1-L8)
- [Commander.ts](file://src/commander/Commander.ts#L0-L88)
- [CommandLoader.ts](file://src/commander/CommandLoader.ts#L0-L40)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)
- [Single.ts](file://src/decorators/Single.ts#L8-L20)

## 详细组件分析

### Single 装饰器分析
`Single` 装饰器是实现单例模式的核心。它使用一个全局 `Map` 对象 `classMap` 来缓存类的实例。当装饰器被应用时，它检查目标类是否已在 `classMap` 中存在实例。若不存在，则创建新实例并存储；若已存在，则复用该实例。

```mermaid
flowchart TD
Start([装饰器调用]) --> CheckMap["检查 classMap 是否已有实例"]
CheckMap --> HasInstance{"已有实例?"}
HasInstance --> |否| CreateInstance["创建新实例并存入 classMap"]
HasInstance --> |是| UseExisting["使用已有实例"]
CreateInstance --> DefineStatic
UseExisting --> DefineStatic
DefineStatic["定义静态属性 ins 指向实例"]
DefineStatic --> ReturnModified["返回修改后的类"]
ReturnModified --> End([装饰完成])
```

**图示来源**  
- [Single.ts](file://src/decorators/Single.ts#L8-L20)

**本节来源**  
- [Single.ts](file://src/decorators/Single.ts#L1-L39)

### InjectCommand 装饰器分析
`InjectCommand` 装饰器负责命令的注册流程。它首先调用 `Single` 装饰器确保命令类的单例性，然后获取该单例实例，设置其 `command` 属性，并将其加入 `pendingCommands` 队列等待注册。

```mermaid
classDiagram
class InjectCommand {
+pendingCommands : Array
+InjectCommand(command : string) : ClassDecorator
+registerPendingCommands() : void
}
class Single {
+classMap : Map
+Single(target : any) : any
+getSingleInstance(command : string) : BaseCommand | null
+getInstances() : BaseCommand[]
}
class BaseCommand {
+command : string
+description : string
+action() : void
}
class FileCommand {
+action() : void
+startInteractiveMode() : void
+handleFileCommand(input : string) : void
}
InjectCommand --> Single : "依赖"
InjectCommand --> BaseCommand : "操作"
FileCommand --> BaseCommand : "继承"
FileCommand --> InjectCommand : "@InjectCommand"
```

**图示来源**  
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)
- [Single.ts](file://src/decorators/Single.ts#L8-L20)
- [BaseCommand.ts](file://src/commander/commands/BaseCommand.ts#L1-L18)
- [FileCommand.ts](file://src/commander/commands/FileCommand.ts#L1-L162)

**本节来源**  
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L1-L42)

## 依赖分析
系统各组件间存在明确的依赖关系。`InjectCommand` 依赖 `Single` 来保证实例唯一性，同时依赖 `Commander` 的 `addCommand` 方法进行注册。`Commander` 依赖 `CommandLoader` 进行动态加载，并自身应用 `@Single` 装饰器。`FileCommand` 作为具体命令实现，依赖 `BaseCommand` 和 `InjectCommand`。

```mermaid
graph LR
Single --> InjectCommand
InjectCommand --> Commander
Commander --> CommandLoader
BaseCommand --> FileCommand
FileCommand --> InjectCommand
```

**图示来源**  
- [Single.ts](file://src/decorators/Single.ts#L1-L39)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L1-L42)
- [Commander.ts](file://src/commander/Commander.ts#L1-L88)
- [CommandLoader.ts](file://src/commander/CommandLoader.ts#L1-L40)
- [BaseCommand.ts](file://src/commander/commands/BaseCommand.ts#L1-L18)
- [FileCommand.ts](file://src/commander/commands/FileCommand.ts#L1-L162)

**本节来源**  
- [package.json](file://package.json#L1-L50)

## 性能考虑
Single 装饰器通过避免重复创建对象实例，显著降低了内存占用和初始化开销。Map 缓存的查找时间复杂度为 O(1)，确保了实例获取的高效性。动态加载机制按需导入命令文件，减少了启动时的资源消耗。整个系统通过单例模式实现了轻量级的依赖管理。

## 故障排除指南
若命令未正确注册，首先检查 `@InjectCommand` 是否正确应用。确认 `Commander.init()` 已被调用，且 `registerPendingCommands()` 成功执行。检查 `classMap` 中是否存在预期的实例，可通过 `getInstances()` 函数调试。确保命令文件被 `CommandLoader` 正确发现和导入。

**本节来源**  
- [Commander.ts](file://src/commander/Commander.ts#L0-L88)
- [CommandLoader.ts](file://src/commander/CommandLoader.ts#L0-L40)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L0-L42)

## 结论
Single 装饰器通过简洁的 Map 缓存机制，有效实现了类的单例模式控制。与 `InjectCommand` 装饰器结合，构建了一个高效、可扩展的命令注册系统。该设计保证了每个命令类仅存在一个实例，优化了内存使用并简化了依赖管理，是 PUtil CLI 工具稳定运行的关键基础。