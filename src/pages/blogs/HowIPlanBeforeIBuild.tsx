import { usePageMeta } from '../../hooks/usePageMeta';
import BlogLayoutContainer from '../../components/blogs/BlogLayoutContainer';
import {
  BlogTitle,
  BlogHeader,
  BlogDesc,
  BlogParagraph,
  WhiteBoldHighlight,
  NormalHighlight,
  CustomColorHighlight,
  BlogTip,
  BlogWarn,
  BlogDontDo,
  BlogOrderedList,
  BlogUnorderedList,
  BlogImage,
  BlogImages,
  BlogEmoji,
  BlogTerminal,
  BlogCodeBlock,
  BlogTextLine,
  BlogLink,
  BlogButton,
  BlogButtonsContainer,
  BlogAuthor,
} from '../../components/blogs/components';
import { HiOutlineRocketLaunch } from 'react-icons/hi2';

function HowIPlanBeforeIBuild() {
  usePageMeta('How I Plan Before I Build — Musab Moahmed');

  return (
    <BlogLayoutContainer>
      <BlogTitle>How I Plan Before I Build</BlogTitle>
      <BlogDesc>How I break a project down before writing any code — and what I skip.</BlogDesc>

      <BlogParagraph>
        Before writing a line of code, I like to{' '}
        <WhiteBoldHighlight>write the plan down</WhiteBoldHighlight> — even a rough one. It turns a
        vague idea into a <NormalHighlight>checklist</NormalHighlight> I can actually work through.
      </BlogParagraph>

      <BlogHeader>1. Start small</BlogHeader>
      <BlogTip title="Pro tip">
        Ship the smallest version that proves the idea works, then iterate.
      </BlogTip>

      <BlogOrderedList
        items={[
          'Write down the core user flow in one sentence.',
          'List the two or three screens or endpoints that flow needs.',
          'Build only those.',
        ]}
      />

      <BlogParagraph>
        Here's a snapshot of a project I built by following exactly that checklist:
      </BlogParagraph>
      <BlogImage
        src="/images/projects/memoryos.png"
        alt="Screenshot of the MemoryOS project dashboard"
      />

      <BlogHeader>2. Set up the project</BlogHeader>
      <BlogTerminal
        commands={[
          'pnpm create vite@latest my-app -- --template react-ts',
          'cd my-app',
          'pnpm install',
        ]}
        title="Getting Started"
      />

      <BlogWarn title="Watch out">
        Don't reach for a database or auth provider before you've validated the idea.
      </BlogWarn>

      <BlogCodeBlock
        code={`{
  "status": "ok",
  "message": "plan before you build"
}`}
        filename="response.json"
        language="JSON"
      />

      <BlogParagraph>
        A couple of other projects that started from the same{' '}
        <CustomColorHighlight color="var(--accent-green-surface)">
          small first step
        </CustomColorHighlight>
        :
      </BlogParagraph>
      <BlogImages
        images={[
          { src: '/images/projects/devboard.png', alt: 'Screenshot of the DevBoard project' },
          { src: '/images/projects/pyautomate.png', alt: 'Screenshot of the PyAutomate project' },
        ]}
      />

      <BlogHeader>3. Know what to avoid</BlogHeader>
      <BlogDontDo>
        Don't add a feature "because it might be useful later." That's how scope creep starts.
      </BlogDontDo>

      <BlogUnorderedList
        items={[
          'Skip abstractions until you have 3 real use cases.',
          'Skip config until you have 2 real environments.',
        ]}
      />

      <BlogTextLine icon={<HiOutlineRocketLaunch />}>
        That's it — plan small, build small, ship.
      </BlogTextLine>

      <BlogParagraph>
        <BlogEmoji src="/images/profile/avatar.png" alt="Author avatar" size="small" /> That's me —
        still following this exact checklist today.
      </BlogParagraph>

      <BlogParagraph>
        Read more about the stack this site is built with on{' '}
        <BlogLink href="https://vitejs.dev" external>
          Vite's docs
        </BlogLink>
        .
      </BlogParagraph>

      <BlogButtonsContainer>
        <BlogButton href="/projects">See my projects</BlogButton>
        <BlogButton href="mailto:hello.muscab@gmail.com">Get in touch</BlogButton>
      </BlogButtonsContainer>

      <BlogAuthor>
        Thanks for reading. If you plan things differently, I'd genuinely like to hear about it.
      </BlogAuthor>
    </BlogLayoutContainer>
  );
}

export default HowIPlanBeforeIBuild;
