export default function(eleventyConfig) {
  eleventyConfig.addPassthroughCopy("rings");
  return {
    dir: {
      input: ".",
      output: "_site"
    }
  };
}
