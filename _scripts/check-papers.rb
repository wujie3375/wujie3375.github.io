# Run locally with ruby _scripts/check-papers.rb. The CV uses quoted, one-line BibTeX fields.
require "date"
require "yaml"

root = File.expand_path("..", __dir__)
papers = YAML.load_file(File.join(root, "_data/papers.yml"))
bib = File.read(File.join(root, "file/CV/publications.bib"), encoding: "UTF-8")
entries = bib.split(/^@article/i).drop(1).map { |s| s.scan(/^\s+(\w+)\s*=\s*"(.*)"/).to_h }

def plain(value)
  (value || "").to_s.delete('{}$').gsub(/–|--/, "-")
end

errors = []
papers.each do |paper|
  name = paper.fetch("aliases").first
  entry = entries.find do |b|
    if paper["arxiv"]
      b["eprint"] == paper["arxiv"]
    else
      b["doi"] && paper["journal_link"].to_s.end_with?(b["doi"])
    end
  end
  unless entry
    errors << "#{name}: no matching CV entry"
    next
  end
  entries.delete_at(entries.index(entry))
  { "title" => "title", "journal" => "journal", "volume" => "volume",
    "article_number" => "pages", "year" => "year", "arxiv" => "eprint" }.each do |key, field|
    errors << "#{name}: #{key}" unless plain(paper[key]) == plain(entry[field])
  end
  if entry["doi"] && !paper["journal_link"].to_s.end_with?(entry["doi"])
    errors << "#{name}: DOI"
  end
  date = paper["sortable_date"]
  dates = [Date.parse(paper["date"]).iso8601, entry["date"], entry.values_at("year", "month", "day").join("-")]
  errors << "#{name}: date" unless dates.compact.all? { |d| d == date }

  authors = entry.fetch("author").split(" and ").map { |s| s.split(", ").reverse.join(" ") }
  errors << "#{name}: authors" unless authors.join(", ") == paper["authors"]
  rank = paper.fetch("author_order")
  me = authors[rank - 1].to_s
  errors << "#{name}: author_order" unless rank.positive? && me.match?(/\AJie Wu[*†]*\z/)
  lead = rank == 1 || me.match?(/[*†]/)
  errors << "#{name}: role" unless lead == entry["keywords"].to_s.split(/,\s*/).include?("firstauthor")
end
entries.each { |b| errors << "CV only: #{b['title']}" }
abort errors.join("\n") unless errors.empty?
puts "OK: #{papers.size} papers match the shared CV bibliography."
