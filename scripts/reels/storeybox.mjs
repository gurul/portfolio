export default {
  url: "https://booth.storeybox.co",
  settle: 4000,
  chapters: {
    booth: { run: async (go) => { await go.wait(1600); await go.to("text=see how it works", 900); await go.wait(300); await go.scroll("text=800+", 1500, 430); await go.wait(1600); } },
    questions: { before: (go) => go.scroll("text=designed for", 10, 90), run: async (go) => { await go.wait(700); await go.to("text=four questions", 900); await go.wait(1000); await go.to("text=leave with something to hold", 800); await go.wait(2000); } },
    keepsake: { before: (go) => go.scroll("text=the story lives", 10, 330), run: async (go) => { for (const x of [1130, 1000, 1130]) { await go.move(x, 430, 800); await go.wait(250); await go.page.mouse.click(x, 430); await go.wait(1500); } } },
    words: { before: (go) => go.scroll("text=in their words", 10, 90), run: async (go) => { await go.wait(1600); await go.scroll("text=where we are", 2600, 420); await go.wait(1200); } },
  },
};
