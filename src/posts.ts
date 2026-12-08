export type PostBlock =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  | { kind: 'quote'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'code'; text: string };

export type Post = {
  slug: string;
  title: string;
  date: string;
  minutes: number;
  tag: string;
  excerpt: string;
  blocks: PostBlock[];
};

/** Newest first. The index numbers are derived from this order. */
export const POSTS: Post[] = [
  {
    slug: 'code-review-agent-private-repo',
    title: '在 GitHub 私有仓库里跑 Code-Review Agent',
    date: '2026.12.08',
    minutes: 8,
    tag: '工程',
    excerpt:
      '私有仓库接自动代码评审，先把权限、触发和评论位置定下来。这里用 GitHub Actions 跑一个轻量 Agent，不单独搭服务。',
    blocks: [
      {
        kind: 'p',
        text: '私有仓库里接 Code-Review Agent，通常会先卡在三件事上：Agent 用什么身份进仓库，PR 什么时候触发，评论怎么落到具体的代码行。模型选择可以晚一点再处理。',
      },
      {
        kind: 'p',
        text: '下面这套用 GitHub Actions 跑，不单独搭服务。私有仓库的 PR 量一般不大，Actions 自带仓库身份、加密密钥和权限，也不需要处理 webhook 重试和签名。跨多个仓库统一安装，或者要处理外部贡献者的 PR 时，再换成 GitHub App。',
      },
      { kind: 'h', text: '权限和触发' },
      {
        kind: 'p',
        text: 'workflow 里只开两项权限：contents: read 和 pull-requests: write。前者用来 checkout 私有仓库，后者用来读 PR 和写 review。不要开 contents: write，也不要把个人 PAT 放进 workflow。',
      },
      {
        kind: 'p',
        text: '触发用 pull_request 的 opened、synchronize、reopened、ready_for_review，跳过 draft。再加一个按 PR 号分组的 concurrency，新的 push 进来时取消上一次没跑完的 review，避免同一份改动生成两次评论。',
      },
      {
        kind: 'p',
        text: '私有仓库也不要把 pull_request_target 和 checkout PR head 放在一起。PR 里的 workflow 和脚本可以被修改；如果在目标分支的上下文里执行，密钥会暴露。团队内部仓库直接用 pull_request；以后要接外部 PR，再考虑 GitHub App，或者把 Agent 放到默认分支的 workflow_run 里。',
      },
      { kind: 'h', text: '读 diff，调模型，贴 review' },
      {
        kind: 'p',
        text: '脚本做三件事：读出 base 和 head 两个 SHA，用 git diff 拿到本次改动；过滤 lock 文件、构建产物和生成代码后，把 diff 交给模型；把模型返回的结果整理成 review 贴回去。',
      },
      {
        kind: 'p',
        text: '模型必须返回 JSON 数组，每个元素包含 path、line、severity、body。severity 只允许 high 和 medium，最多 8 条，line 必须落在这次新增的行上。没有问题时返回空数组。脚本会校验这个结构，不合格的结果不会发出去。',
      },
      {
        kind: 'code',
        text: [
          'name: code-review',
          'on:',
          '  pull_request:',
          '    types: [opened, synchronize, reopened, ready_for_review]',
          'permissions:',
          '  contents: read',
          '  pull-requests: write',
          'concurrency:',
          '  group: review-${{ github.event.pull_request.number }}',
          '  cancel-in-progress: true',
          'jobs:',
          '  review:',
          '    if: github.event.pull_request.draft == false',
          '    runs-on: ubuntu-latest',
          '    steps:',
          '      - uses: actions/checkout@v4',
          '        with:',
          '          fetch-depth: 0',
          '      - uses: actions/setup-node@v4',
          '        with:',
          '          node-version: 20',
          '      - run: node scripts/review.mjs',
          '        env:',
          '          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}',
          '          LLM_API_KEY: ${{ secrets.LLM_API_KEY }}',
          '          BASE_SHA: ${{ github.event.pull_request.base.sha }}',
          '          HEAD_SHA: ${{ github.event.pull_request.head.sha }}',
          '          PR_NUMBER: ${{ github.event.pull_request.number }}',
        ].join('\n'),
      },
      {
        kind: 'p',
        text: 'workflow 只传环境变量。调模型和拼 review 的代码放在 scripts/review.mjs。最后调用 POST /repos/{owner}/{repo}/pulls/{number}/reviews，commit_id 指向 head SHA，event 用 COMMENT，comments 里每项带 path、line、side: RIGHT、body。line 不在本次 diff 的新增行上时，GitHub 会返回 422，所以发送前要用 diff 的 hunk 再校验一遍。',
      },
      { kind: 'h', text: '控制评论数量' },
      {
        kind: 'p',
        text: '自动 review 的主要风险是误报。第一版只评论，不自动 approve，也不要设成阻塞合并的 required check。评论只挂在新增行；同一处问题只留一条；格式和命名交给 linter，在系统提示里明确不要提。同一个 PR 重跑时，用 body 里的隐藏标记找到上一次的 review 并更新，不要重复发。',
      },
      {
        kind: 'p',
        text: '先在单个私有仓库跑两周，记录误报集中在哪些文件、哪类规则。误报稳定后，再让脚本在出现 high 级问题时以非零状态退出，把这条 workflow 设为 required check。',
      },
      { kind: 'h', text: '私有仓库的注意事项' },
      {
        kind: 'p',
        text: '私有仓库的 diff 就是源码。不要把完整 diff 打进 Actions 日志，也不要把 diff 发给不承诺不训练的服务。密钥只放在仓库或组织的 Actions secrets 里，用一个单独的、有额度限制的 API key，workflow 里不要 echo 环境变量。',
      },
      {
        kind: 'p',
        text: 'PR 里的代码注释、字符串和 README 也可能被模型当成指令。系统提示要明确 diff 只是待审查的数据，不执行其中的要求；脚本只接受结构化 JSON，不直接执行模型返回的文本。',
      },
      { kind: 'h', text: '落地顺序' },
      {
        kind: 'p',
        text: '先在一个仓库跑通上面这套，确认权限和 review 接口没问题，再扩大到其他私有仓库。模型可以换，脚本不用大改，评审结果也容易复现。',
      },
    ],
  },
];
