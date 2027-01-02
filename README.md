# Ariaman.ca · Version 9.6

Open index.html or serve this folder as a static site. Keep CNAME and the assets directory at the site root. No build step or package install is required.

## Version 9.6

Home ends with PRAXIS Labs followed by Contact. Select **Tap To Reveal Featured Video** to open the carousel. Video thumbnails are still visible in the full library. The Concise view switch opens the one-page summary in finance.html. Turning it off returns to the originating page, or Home for a direct visit. The résumé button stays beside the switch and appears as a document icon on small screens. Stage keeps its existing player and standby animation.

The About page reads its selected cases from catalog.js. Set `about` to `true` on a project to include it. Set `art` to `"capital"` for the rising contours or `"signal"` for the moving curves. The project title, result summary and destination use the same data as Projects.

## Editing wording without code

1. Extract the ZIP. Open editor.html in a browser from the same folder as index.html.
2. Choose the page and section. Edit as many sections as you like before downloading. Undo section restores that section to the last download or the values loaded at startup.
3. Select Download content.js. Replace the old content.js beside index.html with the downloaded file. Keep the exact filename, even if your browser adds a number.
4. Refresh index.html and the editor. Check both views and a narrow window. Upload the updated content.js to publish those edits.

The editor stores plain text. Use normal punctuation and keep labels short so they fit the cards. The Finance summary group controls the one-page recruiter summary. Job titles, dates, school, honours and location use the same fields as Home and About. The PRAXIS Labs description updates all three pages where it appears. Contact addresses, links, artwork and record IDs stay outside the editor.

Existing projects, awards and videos each have a section. To add or remove items, use the files below and reload the editor. Saved wording overrides individual fields in those files by ID. Keep IDs stable and unique. Do not reuse a deleted ID for a different item. The editor files (editor.html and editor.js) can stay on your computer. All six public pages need content.js. Keep a backup of the folder before publishing.

## Adding a project

Copy the commented example at the top of catalog.js into the list. Keep a comma between entries. Give each project a unique lowercase id with no spaces. Existing links such as projects.html#marketpulse use this id.

- title, tags, meta and summary supply the project list. Tags automatically create filter buttons. A project can have several tags.
- featured puts a project on the homepage and in the illustrated section of Projects. A cover image is optional. Use a 16:10 image and a path like assets/model.jpg. Without a cover the title is typeset automatically.
- intro, result (a pair of short strings), heading and paragraphs fill out the project dialog. Skip any you do not need.
- links accepts multiple actions. For downloads put the actual file in assets and set download to true. For external videos and sites omit download and use the full URL.
- video is an optional local MP4 or WebM path. For YouTube, use a link instead.

```js
links: [
  { label: "Watch on YouTube", href: "https://www.youtube.com/@prax_hq" },
  { label: "Download workbook", href: "assets/model.xlsx", download: true }
]
```

## PRAXIS Labs videos

Edit videos.js to update the homepage carousel and the PRAXIS video library together. Put the first video you want visitors to see at the top. The video list is independent of Projects.

- For YouTube, set title and youtube. Use the 11 characters after v= in the watch link. The external link opens the video on YouTube.
- For a local video, set title and file instead. Put the MP4 or WebM under assets. The page adds playback controls.
- Set poster to a local thumbnail path and duration to a time such as "4:50". Both are optional. YouTube entries without a poster use a remote thumbnail.
- Set featured to false to show the video only in the library. Set hidden to true to leave it off both pages. Hidden records and assets are still publicly accessible.
- The channel avatar is assets/channel.jpg. The two initial thumbnails came from https://www.youtube.com/@prax_hq.

## Contact details

The full homepage separates professional and PRAXIS Labs inquiries. Update the mail and social links in index.html and praxis.html together when the accounts change. The PRAXIS footer uses the page's contact address. The shared résumé request always uses the professional email in site.js. The finance summary in finance.html uses only the professional email and LinkedIn. The Ariaman OS prototype request in catalog.js uses the same email.

## Competitions and awards

Add an entry with a unique id to the awards array in awards.js. Set title, result and detail to the text you want to show. The icon can be cup, medal, laurel or report. Use the optional project field for a matching catalog.js id. The cards center automatically, including on a partly filled last row.

## Finance Experience Summary

Share finance.html directly. Legacy ?view=finance links also open this standalone summary. It has its own print layout. Keep the bullets concise and check print preview if you add text. The MarketPulse sample links directly to an edition on LinkedIn. To change it, update the link in finance.html as well as the project record in catalog.js.

## Photos and brand

The About page uses two 4:5 frames in Training. To replace the existing photos, drop vertical JPEGs into assets under the same names. The current crops are set at the end of profile.css.

- outdoor.jpg for a natural outdoor portrait
- training.jpg for a gym, running or other training photo

Aim for 1600 × 2000 px or larger, with room around the subject for cropping. Keep your full originals and use copies for the website. A grey placeholder appears if an image is missing. No code changes are needed.

The homepage uses the transparent 1254px assets/portrait-cutout.png at up to 400 CSS pixels. The original assets/portrait.jpg remains the sharing image. The shoulder fade and foreground fog are CSS effects in home.css. The new ridgeline.png is a generated backdrop. The previous forest.jpg is retained as an alternate. The haze texture is precomputed. CSS scroll timelines move the portrait, with an older browser fallback in motion.js.

Experience uses the Scotiabank mobile mark from https://www.scotiabank.com/ca/en/about/perspectives.articles.impact.2022-03-scotiabank-190-anniversary.html and the white Vertige logo from https://vertigeinvestmentgroup.com/. The globe, ridge and contour line illustrations are custom SVGs.

In the brand object in site.js, set font to the path of a licensed Neue Montreal WOFF2 and avatar to a square channel image if desired. Until then the wordmark uses locally installed Neue Montreal or a system sans-serif.

Set data-presentation and data-presentation-title on the main element of stage.html to play a presentation. Empty values keep Stage in standby.

Only include files intended for public access. The résumé button opens an email request.

