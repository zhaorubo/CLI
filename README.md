# PUtil CLI

一个基于装饰器的可扩展CLI命令行工具，支持动态命令发现和自动注册。

## 特性

- 🎯 **装饰器驱动**: 使用 `@InjectCommand` 装饰器自动注册命令
- 🔍 **动态发现**: 自动扫描并加载所有命令文件
- 🏗️ **可扩展架构**: 易于添加新命令，无需手动导入
- 📦 **TypeScript支持**: 完整的类型支持和智能提示
- ⚡ **单例模式**: 高效的内存管理

## 安装

```bash
npm install -g putil-cli
```

## 使用方法

### 查看帮助
```bash
putil --help
```

### 执行命令
```bash
putil file
```

## 开发指南

### 添加新命令

1. 在 `src/commander/commands/` 目录下创建新的命令文件
2. 继承 `BaseCommand` 类并实现 `action()` 方法
3. 使用 `@InjectCommand("命令名")` 装饰器

```typescript
import { InjectCommand } from "../../decorators/InjectCommand.js";
import { BaseCommand } from "./BaseCommand.js";

@InjectCommand("mycommand")
export class MyCommand extends BaseCommand {
    description = "我的自定义命令";
    
    action(): void {
        console.log("执行我的命令");
    }
}
```

### 构建项目

```bash
npm run build
```

### 本地开发

```bash
npm run dev
```

## 项目结构

```
src/
├── commander/
│   ├── commands/          # 命令实现
│   │   ├── BaseCommand.ts # 命令基类
│   │   └── FileCommand.ts # 示例命令
│   ├── Commander.ts       # 命令管理器
│   └── CommandLoader.ts   # 动态加载器
├── decorators/
│   ├── InjectCommand.ts   # 命令注入装饰器
│   └── Single.ts          # 单例装饰器
└── index.ts               # 入口文件
```

## 技术栈

- TypeScript
- Commander.js
- Inquirer.js
- ES Modules

## 许可证

MIT

## 贡献

欢迎提交 Issues 和 Pull Requests！

## 更新日志

### 1.0.0
- 初始版本
- 支持装饰器驱动的命令注册
- 动态命令发现机制
- 基础文件命令示例