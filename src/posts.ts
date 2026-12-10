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
        text: '有天晚上十一点多，我在 OmniDesk 的仓库里关掉了一个跑了不到一周的机器人。它没闯祸，只是太吵了。',
      },
      {
        kind: 'p',
        text: 'OmniDesk 不是那种每天有几十个 PR 的项目。更多的时候，是两三个人在改不同的角落，隔几天凑出一个大 PR。白天各忙各的，晚上才有空看代码；经常是一个人开了 PR，第二天早上才等到第一轮意见。',
      },
      {
        kind: 'p',
        text: '我接它进来，是想让它替我们值个夜班。用的是开源的 PR-Agent，挂在 GitHub Actions 上，PR 一开就自动跑。第一版基本没调，直接用默认配置，结果它比谁都爱说话。',
      },
      {
        kind: 'p',
        text: '它给一个改文件名的 PR 留了二十七条评论，其中二十条在讲 import 顺序。还有一次，它建议我给一个生成文件补空行。我把通知关了；第二天早上打开仓库，那个 PR 下面堆了几十条未读。',
      },
      {
        kind: 'p',
        text: '我把它关掉了。第二天又打开，是因为那周的 PR 堆得有点多。这次我把它的输出砍了很多：只看这个 PR 实际改动的行，生成文件和锁文件全部跳过；一个 PR 最多八条评论；格式和命名继续交给 linter。它只能评论，不能 approve，也不能挡合并。',
      },
      {
        kind: 'p',
        text: '它安静了，安静到我有时候会忘记它在跑。第一次觉得它有用，是在一个改配置读取逻辑的 PR 上：一个错误分支被顺手删掉了，人眼很容易看漏，它偏偏在那几行留了评论，说这里可能会吞掉异常。我回去看，确实是我删的。那一刻有点尴尬。',
      },
      {
        kind: 'p',
        text: '它也有犯蠢的时候。上个月它把一个产品里有意保留的兼容分支标成死代码，还在评论里写了很长一段。我把那条评论标成误报，关掉了。还有一个并发问题，它没看出来，最后是同事在午饭时发现的。',
      },
      {
        kind: 'p',
        text: '代码是私有的，这件事我们没敢随便。试了几个服务，最后选了一个不拿数据训练的；key 放在 Actions secrets 里；它能读 diff、写评论，不能改代码。合并按钮还在人手里。',
      },
      {
        kind: 'p',
        text: '现在我们的流程很固定：PR 一开，它先跑；作者自己看一遍，把明显的问题改掉；然后再叫人。reviewer 打开 PR 时，至少不用先处理一堆 import 排序。它不是 reviewer，只是先把地扫一遍；设计上的问题，还是得找人。',
      },
      {
        kind: 'p',
        text: '它现在还在跑。昨天它又留了三条评论：一条是废话，另外两条我改了。暂时没打算关。以后 PR 多了、仓库多了，可能就得换别的东西；不过那是以后的事。',
      },
    ],
  },
];
