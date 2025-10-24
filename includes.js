class Todo {
  constructor() {
    this.tasks = JSON.parse(localStorage.getItem('tasks')) || []; // jesli localStorage puste to stworz pusta tablice
    this.term = ""; // do wyszukiwania zadan
    this.listContainer = document.getElementById("lista");
    this.searchInput = document.getElementById("wyszukiwarka");
    this.addInput = document.getElementById("dodaj_pole");
    this.dateInput = document.getElementById("data_zadania");
    this.addButton = document.getElementById("dodaj_przycisk");

    // nasluchiwanie zdarzen
    this.addButton.addEventListener("click", () => this.dodawanie_zadania());
    this.searchInput.addEventListener("input", () => {
      this.term = this.searchInput.value.trim().toLowerCase();
      this.draw();
    });

    this.draw();
  }

  get filteredTasks() { // zwraca przefiltrowane zadania jesli sa x > 2, inaczej zwraca wszystko
    if (this.term.length < 2) return this.tasks;
    return this.tasks.filter(task => task.text.toLowerCase().includes(this.term));
  }

  draw() {
    this.listContainer.innerHTML = ""; //czysci cala liste

    const ul = document.createElement("ul");

    this.filteredTasks.forEach((task, index) => {
      const li = document.createElement("li");

      // wyroznienie wyszukiwanej frazy
      let textHTML = task.text;
      if (this.term.length >= 2) {
        const regex = new RegExp(`(${this.term})`, "gi");
        textHTML = task.text.replace(regex, "<mark>$1</mark>");
      }

      li.innerHTML = `
        <input type="checkbox" ${task.done ? "checked" : ""}>
        <span class="task-text">${textHTML}</span>
        <small>${task.date ? " " + task.date : ""}</small>
        <button class="usun">x</button>
      `;

      // obsluga klikniec
      li.querySelector(".usun").addEventListener("click", () => this.usuwanie_zadania(index));
      li.querySelector("input[type='checkbox']").addEventListener("change", () => {
        task.done = !task.done;
        this.zapis();
      });

      li.querySelector(".task-text").addEventListener("click", (e) => { // klikniecie na tekst rozpoczyna edycje
        e.stopPropagation();
        this.edycja_zadania(li, index);
      });

      ul.appendChild(li); // dodaj li do ul
    });

    this.listContainer.appendChild(ul); // wstaw ul do html
  }

  dodawanie_zadania() {
    const text = this.addInput.value.trim();
    const date = this.dateInput.value;

    if (text.length < 3 || text.length > 255) {
      alert("treść zadania od 3 do 255 znaków.");
      return;
    }

    this.tasks.push({ text, date, done: false }); // dodaj zadanie do tablicy
    this.zapis();
    this.draw(); // odswiez

    // czyszczenie pol
    this.addInput.value = "";
    this.dateInput.value = "";
  }

  usuwanie_zadania(index) {
    this.tasks.splice(index, 1);
    this.zapis();
    this.draw();
  }

  edycja_zadania(li, index) {
    const span = li.querySelector(".task-text"); // pobierz element tekstu
    const oldText = this.tasks[index].text; // i jego wartosc

    const input = document.createElement("input");
    input.type = "text";
    input.value = oldText;
    input.classList.add("edit-input");

    span.replaceWith(input); // zamienia tekst na input
    input.focus(); // umozliwa zakonczenie edycji kliknieciem w inne miejsce ekranu

    input.addEventListener("blur", () => this.zapis_zmian_edycji());
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.zapis_zmian_edycji();
    });

    this.currentEdit = { index, input }; // zapamietuje ktore zadanie edytuje
  }

  zapis_zmian_edycji() {
    if (this.currentEdit) {
      const { index, input } = this.currentEdit; // pobiera tekst z inputa
      const newText = input.value.trim();
      if (newText.length >= 3 && newText.length <= 255) {
        this.tasks[index].text = newText; // nadpisuje tekst w zadaniu
        this.zapis();
      }
      this.currentEdit = null;
      this.draw();
    }
  }

  zapis() { // do localstorage
    localStorage.setItem('tasks', JSON.stringify(this.tasks));
  }
}

// uruchomienie
window.addEventListener("DOMContentLoaded", () => {
  const dataInput = document.getElementById("data_zadania");
  const today = new Date().toISOString().split("T")[0];
  dataInput.min = today; // minimalna data

  new Todo();
});