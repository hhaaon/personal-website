// The free API host sleeps when nobody visits. Wake it while someone reads
// this page, so articles are more likely to be ready when they are wanted.
fetch(API_URL, { mode: "no-cors" }).catch(() => {
    // The Writing page reports any real problem.
});
