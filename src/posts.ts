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
    slug: 'pr-agent-omnidesk-story',
    title: '多人开发是这么用开源Agent的',
    date: '2026.12.09',
    minutes: 6,
    tag: '故事',
    excerpt:
      '对于小体量的协作仓库其实还挺好用的，规模上去了得考虑别的东西，但那都是后话了',
    blocks: [
      {
        kind: 'p',
        text: 'OmniDesk 的仓库是私有的，PR 不算多，但每次都不小。我们几个人白天各忙各的，晚上才有时间看代码，经常是一个人把 PR 挂上去，第二天早上才等到第一轮意见。',
      },
      {
        kind: 'p',
        text: '最开始想接 PR-Agent，动机很简单：让它在人之前先看一遍，至少别让明显的错误过夜。我们用的是开源的 PR-Agent，把它挂在 GitHub Actions 上，PR 一开就自动跑。',
      },
      { kind: 'h', text: '第一周，它差点被关掉' },
      {
        kind: 'p',
        text: '第一版跑得很快，问题也很多。它会对着空行和生成文件发表意见，把一次配置改动拆成十几条评论；有一次它对代码风格提了意见，而那块代码根本没人打算改。大家把通知静音，PR 里多了几十条待处理。',
      },
      {
        kind: 'p',
        text: '那天晚上我把它关掉了。第二天重新打开时，先把规则收窄：只让它看这次真正改动的行，跳过锁文件和构建产物；只报 high 和 medium 级的问题；一个 PR 最多留八条评论；格式、命名这些交给 linter；只评论，不自动通过，也不挡合并。',
      },
      { kind: 'h', text: '它第一次帮上忙' },
      {
        kind: 'p',
        text: '规则收窄之后，它安静了很多。它第一次真的帮上忙，是在一个改配置读取的 PR 上：一个错误分支被顺手删掉了，人眼很容易扫过去，它却在评论里停在那几行，说这里可能会吞掉异常。我们回去看，确实漏了。',
      },
      {
        kind: 'p',
        text: '那次之后，我们看 PR 的顺序变了。先看它的摘要和几条评论，把明显的问题修掉，再去找人聊设计。设计上的决定还是由人来做，但人拿到的已经是一个干净一些的 PR。',
      },
      { kind: 'h', text: '私有仓库的顾虑' },
      {
        kind: 'p',
        text: '把代码发给模型这件事，我们讨论了很久。OmniDesk 的代码是私有的，最后选的是不拿数据训练的接口；密钥只放在 Actions secrets 里；Agent 的权限只够读 diff 和写评论，不能改代码，也不能 approve。它每天在后台跑，但没有任何合并权限。',
      },
      {
        kind: 'p',
        text: '还有一个更现实的问题：它不懂业务。有一次它把一个产品上有意为之的兼容分支标成死代码；也有一次它没看出一个并发问题。我们现在把它的意见分成两类：代码层面的硬问题，直接改；涉及设计和产品判断的，回到人这里。',
      },
      { kind: 'h', text: '现在' },
      {
        kind: 'p',
        text: 'OmniDesk 的 PR-Agent 还在跑。PR 没有变少，review 也没有变成自动通过；现在的流程是作者先把第一遍过完，reviewer 打开 PR 时，格式和明显的 bug 已经被处理过，剩下的是几个需要讨论的地方。',
      },
      {
        kind: 'p',
        text: '它没有替我们做 code review。大多数时候，它只是把明显的错误、被删掉的分支和走不到的路径先挑出来，让我们把时间花在设计和产品判断上。现在它还在 OmniDesk 的 PR 里跑；规则没怎么变，它提的意见我们会看，但不一定照做。',
      },
    ],
  },
];
