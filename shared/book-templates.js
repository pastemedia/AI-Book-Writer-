export const trimSizes = {
  '152.4,228.6': '6 × 9 in',
  '148,210': 'A5',
  '127,203.2': '5 × 8 in',
  '177.8,254': '7 × 10 in',
  '203.2,203.2': '8 × 8 in',
  '215.9,279.4': 'US Letter',
  '210,297': 'A4',
}

export const bookTemplates = {
  novel: {
    label: 'Novel', description: 'Compact pages with a classic serif and quiet chapter openers.',
    trim: '127,203.2', type: {font:'Georgia', size:11, leading:1.5, inside:19, outside:15},
    sections: [['Dedication','front'],['Chapter 1'],['Acknowledgments','back']],
    css: '.flow h1{margin-top:1.4em;font-weight:normal}.flow p:first-of-type{text-indent:0}.flow p+p{text-indent:1.25em}',
  },
  nonfiction: {
    label: 'Nonfiction', description: 'A reading layout with clear subheadings, notes, and references.',
    trim: '152.4,228.6', type: {font:'Georgia', size:11, leading:1.55, inside:23, outside:18},
    sections: [['Introduction','front'],['Chapter 1'],['Notes','back'],['References','back']],
    css: '.flow h2{color:#334a40;margin-top:1.1em}.flow blockquote{border-inline-start:2px solid #82988a;padding-inline-start:.8em}',
  },
  textbook: {
    label: 'Textbook', description: 'Wider pages for lessons, worked examples, exercises, and tables.',
    trim: '177.8,254', type: {font:'Arial', size:11, leading:1.52, inside:23, outside:21},
    sections: [['How to Use This Book','front'],['Unit 1','chapter','<h2>Learning objectives</h2><h2>Lesson</h2><h2>Worked example</h2><h2>Exercises</h2>'],['Answer Key','back'],['Glossary','back']],
    css: '.flow :is(h1,h2){color:#224760}.flow th{background:#e4edf1}.flow p{text-align:start}',
  },
  cookbook: {
    label: 'Cookbook', description: 'Room for step-by-step recipes, ingredient lists, and photos.',
    trim: '177.8,254', type: {font:'Georgia', size:11, leading:1.55, inside:22, outside:20},
    sections: [['Introduction','front'],['Recipe Title','chapter','<h2>Ingredients</h2><ul><li></li></ul><h2>Method</h2><ol><li></li></ol><h2>Notes</h2>'],['Recipe Index','back']],
    css: '.flow h2{color:#725036;border-bottom:1px solid #d7c6ad;padding-bottom:.2em}.flow figcaption{font-style:italic}.flow p{text-align:start}',
  },
  memoir: {
    label: 'Memoir', description: 'Open typography for personal narratives and occasional photos.',
    trim: '152.4,228.6', type: {font:'Georgia', size:11.5, leading:1.62, inside:23, outside:20},
    sections: [['Author’s Note','front'],['Chapter 1'],['Acknowledgments','back']],
    css: '.flow h1{font-weight:normal;margin-top:1em}.flow figcaption{font-size:.85em;font-style:italic}',
  },
  children: {
    label: 'Children’s picture book', description: 'Square pages, large type, and room for artwork.',
    trim: '203.2,203.2', type: {font:'Arial', size:18, leading:1.4, inside:17, outside:17},
    sections: [['Title Page','front'],['Story']],
    css: '.flow h1{font-weight:600}.flow p{text-align:start}.flow figure{margin:.6em 0}.flow figcaption{font-size:.72em}',
  },
  poetry: {
    label: 'Poetry collection', description: 'Generous margins and left-aligned verse.',
    trim: '127,203.2', type: {font:'Georgia', size:12, leading:1.6, inside:22, outside:19},
    sections: [['Dedication','front'],['Poem Title'],['Acknowledgments','back']],
    css: '.flow h1{font-weight:normal;margin-bottom:1.5em}.flow p{text-align:start;text-align-last:auto}',
  },
}
