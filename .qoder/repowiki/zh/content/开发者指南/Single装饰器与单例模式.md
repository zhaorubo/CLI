# Single装饰器与单例模式

<cite>
**Referenced Files in This Document**   
- [Single.ts](file://src/decorators/Single.ts)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts)
- [BaseCommand.ts](file://src/commander/commands/BaseCommand.ts)
- [Commander.ts](file://src/commander/Commander.ts)
</cite>

## 目录
1. [简介](#简介)
2. [核心实现机制](#核心实现机制)
3. [惰性单例与性能优势](#惰性单例与性能优势)
4. [在命令系统中的应用](#在命令系统中的应用)
5. [使用注意事项](#使用注意事项)
6. [架构关系图](#架构关系图)

## 简介

`@Single` 装饰器是项目中实现单例模式的核心工具，主要用于确保特定类在整个应用生命周期中仅存在一个实例。该装饰器广泛应用于命令行界面（CLI）系统的命令类管理，通过与 `@InjectCommand` 装饰器协同工作，保证每个命令仅注册一次，避免重复实例化带来的资源浪费和逻辑冲突。

**Section sources**
- [Single.ts](file://src/decorators/Single.ts#L8-L20)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)

## 核心实现机制

`@Single` 装饰器通过一个全局的 `Map` 对象 `classMap` 来缓存类的唯一实例。其工作流程如下：

1. **实例缓存**：以原始类的构造函数（`target`）作为键，检查 `classMap` 是否已存在该类的实例。若不存在，则创建新实例并存入 `Map`。
2. **类扩展**：返回一个继承自原始类的匿名类 `modifiedClass`，该类定义了一个静态属性 `ins`，其值指向 `classMap` 中存储的唯一实例。
3. **访问统一**：后续通过 `ModifiedClass.ins` 即可访问该类的唯一实例，无论调用多少次，都返回同一个对象。

这种设计巧妙地结合了装饰器模式与闭包机制，实现了透明的单例控制，使用者无需关心实例化过程，只需通过静态属性 `ins` 访问即可。

**Section sources**
- [Single.ts](file://src/decorators/Single.ts#L8-L20)

## 惰性单例与性能优势

该实现属于**惰性单例（Lazy Singleton）**模式，即实例在首次被访问时才创建。这一设计在多命令环境下具有显著的内存与性能优势：

- **按需加载**：只有当某个命令类被实际使用（通过 `ins` 访问）时，其实例才会被创建，避免了应用启动时大量无用实例的初始化开销。
- **内存高效**：未使用的命令类不会占用内存，系统资源得到最优利用。
- **启动快速**：应用初始化阶段仅加载必要的核心模块，命令实例的创建被推迟到实际需要时，提升了启动速度。

**Section sources**
- [Single.ts](file://src/decorators/Single.ts#L8-L20)

## 在命令系统中的应用

`@Single` 装饰器在 `@InjectCommand` 中被直接调用，这是确保命令类单例性的关键环节。其上下文逻辑如下：

1. `@InjectCommand(command)` 装饰器接收一个命令名称字符串。
2. 在装饰器内部，首先对目标类应用 `@Single(target)`，返回一个带有 `ins` 静态属性的 `ModifiedClass`。
3. 通过 `ModifiedClass.ins` 获取该命令类的唯一实例，并设置其 `command` 属性。
4. 将该实例加入待注册队列 `pendingCommands`。
5. 最终由 `Commander` 类统一注册所有命令。

这种设计确保了：
- **唯一性**：每个命令类在整个系统中仅存在一个实例，避免了重复注册导致的冲突。
- **一致性**：所有对命令类的访问都指向同一个实例，保证了状态和行为的一致性。
- **解耦**：命令的注册与实例化逻辑被分离，提高了代码的可维护性。

**Section sources**
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)
- [Commander.ts](file://src/commander/Commander.ts#L60-L85)

## 使用注意事项

尽管 `@Single` 装饰器提供了便捷的单例控制，但开发者需注意以下关键点：

- **构造函数副作用**：由于单例实例仅创建一次，因此命令类的构造函数中的任何副作用（如文件读写、网络请求、全局状态修改等）也只会执行一次。应避免在构造函数中进行此类操作，或确保其幂等性。
- **状态管理**：单例实例的状态在整个应用生命周期中持续存在，需谨慎管理其内部状态，防止内存泄漏或状态污染。
- **依赖注入**：若命令类依赖外部服务，应通过方法注入或属性注入，而非在构造函数中直接实例化，以保证灵活性和可测试性。

**Section sources**
- [BaseCommand.ts](file://src/commander/commands/BaseCommand.ts#L3-L18)
- [Single.ts](file://src/decorators/Single.ts#L8-L20)

## 架构关系图

```mermaid
classDiagram
class Single {
+classMap : Map
+Single(target) : any
+getSingleInstance(command) : BaseCommand | null
+getInstances() : BaseCommand[]
}
class InjectCommand {
+pendingCommands : Array
+InjectCommand(command) : ClassDecorator
+registerPendingCommands() : void
}
class BaseCommand {
+command : string
+description : string
+action() : void
}
class Commander {
+ins : Commander
+init() : Promise~void~
+addCommand(command) : void
-program : Command
}
InjectCommand --> Single : "调用 Single()"
InjectCommand --> BaseCommand : "注入 command 属性"
Commander --> InjectCommand : "调用 registerPendingCommands()"
BaseCommand <|-- FileCommand : "继承"
Single --> BaseCommand : "缓存实例"
```

**Diagram sources**
- [Single.ts](file://src/decorators/Single.ts#L8-L20)
- [InjectCommand.ts](file://src/decorators/InjectCommand.ts#L11-L32)
- [BaseCommand.ts](file://src/commander/commands/BaseCommand.ts#L3-L18)
- [Commander.ts](file://src/commander/Commander.ts#L60-L85)