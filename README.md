# Paperclip · Demo

用于阅读 Paperclip 源码，以及绘制架构、流程、数据模型和部署图。源码来自 [Paperclip `0f5f639`](https://github.com/paperclipai/paperclip/commit/0f5f639ff4bc8412db87022c24043f0b94c3eb15)。

| 研究内容 | 入口 |
| --- | --- |
| 系统架构 | [产品与系统分层](doc/GOAL.md) · [前端](ui/src/) · [后端 API](server/src/routes/) |
| 业务流程 | [功能地图](maps/feature-map/) · [代理访问地图](maps/agent-access-map/) · [编排服务](server/src/services/) |
| Agent | [Claude Code](packages/adapters/claude-local/) · [Codex](packages/adapters/codex-local/) · [Runner 架构](doc/architecture/paperclip-runner.md) · [执行与恢复](doc/AGENTS-AND-RUNS.md) |
| 数据模型 | [表结构](packages/db/src/schema/) · [数据库文档](doc/DATABASE.md) |
| 部署 | [部署概览](docs/deploy/overview.md) · [Compose](docker/docker-compose.yml) · [ECS 任务定义](docker/ecs-task-definition.json) · [代理镜像](docker/agent-runtime/) |

本快照的代理入口聚焦 Claude 和 Codex。画完整的原版部署图时，可对照[精简前的部署配置](https://github.com/wwwww480/Demo/tree/70228221bb0b43c57aadf6152079935ad1c096f3/docker)。

更多资料见[任务与协作](doc/WORKFLOWS.md)、[集成](doc/INTEGRATIONS.md)、[后台调度](doc/IDLE-WORK.md)、[运维](doc/OPERATIONS.md)、[上游产品说明](doc/UPSTREAM-REFERENCE.md)和[上游代理参考](doc/PROVIDER-REFERENCE.md)。
