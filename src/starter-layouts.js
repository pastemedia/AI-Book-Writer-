const titlePage = {
  id: 'title',
  label: 'Title page',
  html: '<section style="text-align:center;padding:18% 8%"><h1>Book title</h1><p>Subtitle</p><hr><p>Author name</p></section>',
}

export function starterLayouts(panel, photo) {
  const image = photo || '<p class="layout-callout" style="color:#263d34">Add a book image here.</p>'
  if (panel === 'front') return [
    titlePage,
    {
      id: 'editorial', label: 'Editorial cover',
      html: `<section data-layout="editorial" style="background-color:var(--book-accent,#263d34);color:#fff9e9;padding:9%">
        <p style="letter-spacing:2px">SERIES NAME</p>
        <h1 data-layout-field="title" style="font-size:2.75em;line-height:1.05">Book title</h1>
        <p data-layout-field="subtitle">Subtitle</p>${image}<hr><p data-layout-field="author">Author name</p>
      </section>`,
    },
  ]
  if (panel === 'back') return [
    {
      id: 'blurb', label: 'Back cover blurb',
      html: '<section style="padding:9%"><h1>About the book</h1><p>Introduce the book and give readers a reason to turn the page.</p><hr><h2>About the author</h2><p>Add a short author biography.</p></section>',
    },
  ]
  if (panel === 'spine') return [
    {
      id: 'spine', label: 'Spine title',
      html: '<section style="writing-mode:vertical-rl;margin:1em auto"><h1 style="font-size:1em">Book title</h1><p>Author name</p></section>',
    },
  ]
  return [
    {
      id: 'opener', label: 'Chapter opener',
      html: '<section><p>CHAPTER ONE</p><h1>Chapter title</h1><hr><p>Open your chapter here.</p></section>',
    },
    titlePage,
    {
      id: 'recipe', label: 'Recipe page',
      html: `<section data-layout="recipe"><h1 data-layout-field="title">Recipe title</h1><p data-layout-field="timing">Serves 4 · Prep 15 min · Cook 30 min</p>
        ${image}<div class="layout-columns">
          <div class="layout-column"><h2>Ingredients</h2><ul><li>Add an ingredient and quantity.</li></ul></div>
          <div class="layout-column"><h2>Method</h2><ol><li>Describe the first step.</li></ol></div>
        </div>
      </section>`,
    },
    {
      id: 'lesson', label: 'Textbook lesson',
      html: `<section><p>UNIT 1</p><h1>Lesson title</h1>
        <section class="layout-callout"><h2>Learning objectives</h2><ul><li>Describe what learners will be able to do.</li></ul></section>
        <h2>Worked example</h2><p>Explain the concept with a concrete example.</p>
        <h2>Practice</h2><ol><li>Add a question or activity.</li></ol>
      </section>`,
    },
    {
      id: 'photo', label: 'Photo essay',
      html: `<section><h1>Photo essay title</h1>${image}
        <blockquote class="layout-quote">Add a short quote or observation.</blockquote>
        <p>Tell the story behind the image.</p>
      </section>`,
    },
  ]
}
