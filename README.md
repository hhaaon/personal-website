# personal-website

My portfolio: **https://hhaaon.github.io/personal-website/**

Plain HTML, CSS and JavaScript, with no framework and no build step.

- **Failure demo:** the homepage lets you switch off parts of my
  [URL shortener](https://github.com/hhaaon/URL-Shortener) and see what it does.
- **Writing:** articles come from my own
  [blog API](https://github.com/hhaaon/blog-api), built with Spring Boot and
  PostgreSQL. A daily GitHub Action saves a copy, so articles can be read even
  when the API is asleep or down.
- **Projects:** written in the same API's editor, each with an optional article.
- **Light and dark mode,** following the visitor's system setting.

## Run it locally

```
python -m http.server 5500
```

Open http://localhost:5500. On that address the site uses the blog API running on
your own computer at port 8080.

[marked](https://github.com/markedjs/marked) and
[DOMPurify](https://github.com/cure53/DOMPurify) in `vendor/` keep their own
licences. The font is
[Familjen Grotesk](https://fonts.google.com/specimen/Familjen+Grotesk), under
the SIL Open Font License.
