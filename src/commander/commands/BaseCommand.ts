/**
 * @author Popo
 * @date 2018/10/10
 */
export abstract class BaseCommand {
    /**
     * 当前命令
     * 使用 @InjectCommand 时注入
     */
    command: string = '';
    /**
     * 命令描述
     */
    description: string = '测试描述';
    /** 
     * 启动命令
     */
    abstract action(): void;
}