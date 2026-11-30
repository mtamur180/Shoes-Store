"use client";

export type StoryStyle = "gallery" | "material";
export type MaterialStorySlideInput = { heading?: string; body: string };
export type MaterialStoryInput = { eyebrow?: string; title?: string; image?: string; slides: MaterialStorySlideInput[] };

export const MAX_STORY_SLIDES = 8;
export const emptyMaterialStory = (): MaterialStoryInput => ({ eyebrow: "The Material", title: "", image: "", slides: [{ heading: "", body: "" }] });

type Props = {
  storyStyle: StoryStyle;
  materialStory: MaterialStoryInput | null | undefined;
  onChange: (value: { storyStyle: StoryStyle; materialStory: MaterialStoryInput | null }) => void;
};

const designs: { value: StoryStyle; label: string; hint: string }[] = [
  { value: "gallery", label: "Gallery cards", hint: "Craftsmanship intro on the left, scrolling image cards on the right." },
  { value: "material", label: "Material story", hint: "One large image with a white card of text slides, progress bar and arrows." },
];

/** "Behind the Boot" design picker plus the content fields for the material story design. */
export default function StoryStyleFields({ storyStyle, materialStory, onChange }: Props) {
  const story = materialStory ?? emptyMaterialStory();
  const setStory = (next: Partial<MaterialStoryInput>) => onChange({ storyStyle, materialStory: { ...story, ...next } });
  const setSlide = (index: number, next: Partial<MaterialStorySlideInput>) =>
    setStory({ slides: story.slides.map((slide, i) => (i === index ? { ...slide, ...next } : slide)) });
  const moveSlide = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= story.slides.length) return;
    const slides = [...story.slides];
    [slides[index], slides[target]] = [slides[target], slides[index]];
    setStory({ slides });
  };

  return <fieldset className="w-full max-w-2xl rounded-lg border border-gray-300 p-5">
    <legend className="px-2 font-semibold">“Behind the Boot” design</legend>
    <div className="grid gap-3 sm:grid-cols-2">
      {designs.map((design) => <label key={design.value} className={`flex cursor-pointer gap-3 rounded-md border p-4 ${storyStyle === design.value ? "border-blue-500 bg-blue-50" : "border-gray-300"}`}>
        <input
          type="radio"
          name="storyStyle"
          className="radio radio-sm radio-primary mt-0.5"
          checked={storyStyle === design.value}
          onChange={() => onChange({ storyStyle: design.value, materialStory: design.value === "material" ? story : materialStory ?? null })}
        />
        <span><span className="block font-medium">{design.label}</span><span className="mt-1 block text-sm text-gray-600">{design.hint}</span></span>
      </label>)}
    </div>

    {storyStyle === "material" && <div className="mt-6 flex flex-col gap-4">
      <p className="text-sm text-gray-600">Leave a field empty to use the default (title = product material, image = product main image).</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="form-control">
          <span className="label-text mb-1">Small heading</span>
          <input type="text" maxLength={80} className="input input-bordered" placeholder="The Material" value={story.eyebrow ?? ""} onChange={(e) => setStory({ eyebrow: e.target.value })} />
        </label>
        <label className="form-control">
          <span className="label-text mb-1">Main title</span>
          <input type="text" maxLength={120} className="input input-bordered" placeholder="Natural American Alligator" value={story.title ?? ""} onChange={(e) => setStory({ title: e.target.value })} />
        </label>
      </div>
      <label className="form-control">
        <span className="label-text mb-1">Image path or URL</span>
        <input type="text" maxLength={500} className="input input-bordered" placeholder="editorial/ranch-boots.png" value={story.image ?? ""} onChange={(e) => setStory({ image: e.target.value })} />
      </label>

      <div className="flex flex-col gap-3">
        <span className="label-text">Text slides ({story.slides.length}/{MAX_STORY_SLIDES})</span>
        {story.slides.map((slide, index) => <div key={index} className="rounded-md border border-gray-200 bg-gray-50 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium">Slide {index + 1}</span>
            <div className="flex gap-1">
              <button type="button" className="btn btn-ghost btn-xs" disabled={index === 0} onClick={() => moveSlide(index, -1)} aria-label={`Move slide ${index + 1} up`}>↑</button>
              <button type="button" className="btn btn-ghost btn-xs" disabled={index === story.slides.length - 1} onClick={() => moveSlide(index, 1)} aria-label={`Move slide ${index + 1} down`}>↓</button>
              <button type="button" className="btn btn-ghost btn-xs text-red-600" disabled={story.slides.length === 1} onClick={() => setStory({ slides: story.slides.filter((_, i) => i !== index) })}>Remove</button>
            </div>
          </div>
          <input type="text" maxLength={120} className="input input-bordered input-sm mb-2 w-full" placeholder="Slide heading (optional), e.g. The Most Coveted" value={slide.heading ?? ""} onChange={(e) => setSlide(index, { heading: e.target.value })} />
          <textarea maxLength={1200} className="textarea textarea-bordered h-24 w-full" placeholder="Slide text" value={slide.body} onChange={(e) => setSlide(index, { body: e.target.value })} />
        </div>)}
        <button type="button" className="btn btn-outline btn-sm w-fit" disabled={story.slides.length >= MAX_STORY_SLIDES} onClick={() => setStory({ slides: [...story.slides, { heading: "", body: "" }] })}>+ Add slide</button>
      </div>
    </div>}
  </fieldset>;
}
