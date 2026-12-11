let errors = [];
const searchBox = document.getElementById("search");
const results = document.getElementById("results");

async function loadErrors() {
  try {
    const response = await fetch("errors.json");
    if (!response.ok) {
      throw new Error("errors.json returned status " + response.status);
    }
    errors = await response.json();
    render(errors);
  } catch (err) {
    console.error(err);
    results.textContent = "Could not load the error list: " + err.message;
  }
}

function makeSection(title, content) {
  const wrapper = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = title;
  wrapper.appendChild(heading);
  wrapper.appendChild(content);
  return wrapper;
}

function makeList(items, ordered) {
  const list = document.createElement(ordered ? "ol" : "ul");
  items.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    list.appendChild(li);
  });
  return list;
}

function makeText(text) {
  const p = document.createElement("p");
  p.textContent = text;
  return p;
}

function makeCode(lines) {
  const pre = document.createElement("pre");
  pre.textContent = lines.join("\n");
  return pre;
}

function render(list) {
  results.innerHTML = "";

  if (list.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No match yet. Try another word, like the service name.";
    results.appendChild(empty);
    return;
  }

  list.forEach(item => {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.testid = "result-card";

    const title = document.createElement("h2");
    title.textContent = item.title;
    card.appendChild(title);

    card.appendChild(makeSection("What it means", makeText(item.meaning)));
    card.appendChild(makeSection("Most common causes (check in order)", makeList(item.causes, true)));
    card.appendChild(makeSection("How to check", makeCode(item.checks)));
    card.appendChild(makeSection("Typical fix", makeText(item.fix)));
    if (item.production) {
      const story = document.createElement("div");
      story.className = "production";
      story.appendChild(makeSection("Common real-world pattern: what it looked like", makeText(item.production.situation)));
      story.appendChild(makeSection("What it really was", makeText(item.production.cause)));
      story.appendChild(makeSection("What fixed it", makeText(item.production.resolution)));
      story.appendChild(makeSection("Lesson", makeText(item.production.lesson)));
      card.appendChild(story);
    }
    results.appendChild(card);
  });
}

searchBox.addEventListener("input", () => {
  const query = searchBox.value.trim().toLowerCase();
  if (!query) {
    render(errors);
    return;
  }
    const words = query.split(/\s+/);
    const matches = errors.filter(item => {
    const text = [item.title, item.meaning, ...item.keywords].join(" ").toLowerCase();
    return words.every(word => text.includes(word));
  });
  render(matches);
});

loadErrors();
