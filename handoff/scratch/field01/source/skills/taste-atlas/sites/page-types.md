# Page types

What each kind of page has to do, in what order, with what proof. Use it after you know the idea and before you design: it settles the skeleton, not the look. Find your type, answer the one question, pick a version, then build it with the [kit](../kit/README.md) and finish it with the [last checks](../make.md#8-make-sure-it-works).

| Page | The visitor's one question | Blueprint | Starter |
|---|---|---|---|
| SaaS, product landing | Will this fix my problem without a project to install it? | [products](page-types/products.md#saas-and-product-landing) | `saas` |
| Developer tool | Can I have it running in a minute, and is the claim true? | [products](page-types/products.md#developer-tool) | `docs` or `saas` |
| Mobile-app landing | What will be on my phone tonight? | [products](page-types/products.md#mobile-app-landing) | `saas` |
| Pricing | What will I pay, really, and what when I grow? | [products](page-types/products.md#pricing) | `saas` |
| Waitlist, launch | What is it, when, and why give you my email? | [products](page-types/products.md#waitlist-and-launch) | `saas`, cut to one section |
| Portfolio, studio | Have you made something like what I need? | [makers and places](page-types/makers-and-places.md#portfolio-and-studio) | `portfolio` |
| Restaurant, hotel, place | Is it open, where is it, what is it like, can I book? | [makers and places](page-types/makers-and-places.md#restaurant-hotel-place) | `event` |
| Event, conference | When, where, who, how much? | [makers and places](page-types/makers-and-places.md#event-and-conference) | `event` |
| About, careers | Who are these people, and would I fit? | [makers and places](page-types/makers-and-places.md#about-and-careers) | `editorial` |
| Shop home | Do they have my kind of thing? | [shops](page-types/shops.md#shop-home) | `shop` |
| Product page | Is this the right one, and when is it here? | [shops](page-types/shops.md#product-page) | `shop` |
| Sign-up, checkout | How much more do you want from me? | [shops](page-types/shops.md#sign-up-and-checkout) | `shop` |
| Editorial, long read | Is this worth ten minutes? | [reading and tools](page-types/reading-and-tools.md#editorial-and-long-read) | `editorial` |
| Docs | How do I do this one thing? | [reading and tools](page-types/reading-and-tools.md#docs) | `docs` |
| Dashboard, app shell | Is anything wrong, and what do I do about it? | [reading and tools](page-types/reading-and-tools.md#dashboard-and-app-shell) | none, use the project's system |

`node "<skill>/scripts/start.mjs" <dir> --type <starter>` copies the skeleton with only the kit parts it needs.

## Rules for every type

1. **Write the question down, then answer it on the first screen in words.** If the answer needs a scroll, the hero is decoration.
2. **One job per section.** Name the job in a comment before you write markup: "prove it is fast", "remove the fear of moving data". A section whose job you can't name goes.
3. **Every claim stands next to its proof**, in the same screenful: the number with its method, the quote with a name and a role, the feature running. No proof yet: say less. Never invent a customer, a figure or a review.
4. **The order follows doubt, not your org chart.** After the promise comes the first objection a real visitor has. Sort sections by that list.
5. **One action, one wording, repeated.** "Book a crossing" in the header, hero and footer. Second actions are links, not a second filled button.
6. **Two neighbours never share a composition.** Alternate dense and open, wide and narrow, words and object. Three card rows in a page is a template.
7. **The end is a page too.** Last section: the action again with the last doubt answered (price, cancelling, delivery), then a footer that helps ([ways](../elements/footer.md)).
8. **The phone version is a different edit.** Same facts, fewer of them open at once, the action within thumb reach, nothing that needs hover.

## Choosing between the versions

Each type lists two or three versions that differ in **structure**: what carries the page. Choose by the strongest true thing you have.

| You have | Let this carry the page |
|---|---|
| a product that explains itself in ten seconds of use | the thing itself, running, as the hero and the thread |
| a number or test nobody can argue with | the evidence: method, comparison, a way to repeat it |
| a person with a point of view | a letter: one voice, few pictures, a signature |
| a beautiful object or place | the object: scroll moves around it, words are captions |
| many good things of equal weight | an index: a list that is the navigation |
| very little yet | one screen: a sentence, a date, one field |

When the brief is open, offer two versions from different rows, not two looks of one ([make a page](../make.md#2-find-the-picture-that-makes-people-want-it)).

## How the examples were checked

Every linked site was opened on 24 December 2026 and its **text and order** read. Only Plausible's dashboard was also captured and looked at. So "opens with", "then", "says" are observed; how it looks or moves is not claimed. Sites change: open the link again before you quote it to someone, and take the mechanism, never the copy or the assets.
