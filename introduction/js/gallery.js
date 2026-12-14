const STORAGE_KEY = "guestbook-entries";
const ROLES = ["Classmate", "Instructor", "Recruiter", "Friend or family", "Other"];
const RATINGS = [1, 2, 3, 4, 5];
const MAX_MESSAGE = 300;

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveEntries(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (e) {}
}

const GuestbookForm = {
  emits: ["submit-entry"],
  data() {
    return {
      roles: ROLES,
      ratings: RATINGS,
      name: "",
      role: ROLES[0],
      rating: 5,
      message: "",
      error: ""
    };
  },
  computed: {
    remaining() {
      return MAX_MESSAGE - this.message.length;
    }
  },
  methods: {
    submit() {
      const name = this.name.trim();
      const message = this.message.trim();
      if (!name || !message) {
        this.error = "Please enter your name and a short message.";
        return;
      }
      this.$emit("submit-entry", { name, role: this.role, rating: this.rating, message });
      this.name = "";
      this.role = ROLES[0];
      this.rating = 5;
      this.message = "";
      this.error = "";
    }
  },
  template: `
    <form novalidate @submit.prevent="submit">
      <div class="field">
        <label for="gb-name">Your name</label>
        <input id="gb-name" type="text" maxlength="40" autocomplete="name" v-model="name">
      </div>
      <fieldset>
        <legend>I am a</legend>
        <div class="choices">
          <label v-for="r in roles" :key="r" class="choice">
            <input type="radio" name="gb-role" :value="r" v-model="role"><span>{{ r }}</span>
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend>How would you rate this site?</legend>
        <div class="choices">
          <label v-for="n in ratings" :key="n" class="choice">
            <input type="radio" name="gb-rating" :value="n" v-model="rating"><span>{{ n }} &#9733;</span>
          </label>
        </div>
      </fieldset>
      <div class="field">
        <label for="gb-message">Message</label>
        <textarea id="gb-message" rows="4" :maxlength="${MAX_MESSAGE}" v-model="message"></textarea>
        <span class="hint">{{ remaining }} characters left</span>
      </div>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <button type="submit" class="btn btn-primary">Sign the guestbook</button>
    </form>`
};

const GuestbookSummary = {
  props: ["entries"],
  computed: {
    count() {
      return this.entries.length;
    },
    average() {
      if (!this.count) return "-";
      const total = this.entries.reduce((sum, e) => sum + e.rating, 0);
      return (total / this.count).toFixed(1);
    }
  },
  template: `
    <div class="stats">
      <div class="stat"><strong>{{ count }}</strong><span>notes</span></div>
      <div class="stat"><strong>{{ average }}</strong><span>average rating</span></div>
    </div>`
};

const GuestbookEntry = {
  props: ["entry"],
  emits: ["remove"],
  computed: {
    stars() {
      return "\u2605".repeat(this.entry.rating) + "\u2606".repeat(5 - this.entry.rating);
    }
  },
  template: `
    <article class="entry">
      <div class="entry-head">
        <strong>{{ entry.name }}</strong>
        <span class="role-tag">{{ entry.role }}</span>
        <span class="stars" :aria-label="'Rated ' + entry.rating + ' out of 5'">{{ stars }}</span>
      </div>
      <p>{{ entry.message }}</p>
      <div class="entry-foot">
        <span>{{ entry.date }}</span>
        <button type="button" class="link-btn" @click="$emit('remove')">Remove</button>
      </div>
    </article>`
};

const GuestbookApp = {
  data() {
    return { entries: loadEntries() };
  },
  methods: {
    add(entry) {
      this.entries.unshift({ id: Date.now(), date: new Date().toLocaleDateString(), ...entry });
      saveEntries(this.entries);
    },
    remove(id) {
      this.entries = this.entries.filter((e) => e.id !== id);
      saveEntries(this.entries);
    },
    clear() {
      if (confirm("Remove all notes from this browser?")) {
        this.entries = [];
        saveEntries(this.entries);
      }
    }
  },
  template: `
    <div class="gb-layout">
      <section class="gb-panel" aria-labelledby="gb-form-title">
        <h2 id="gb-form-title">Leave a note</h2>
        <guestbook-form @submit-entry="add"></guestbook-form>
      </section>
      <section class="gb-panel" aria-labelledby="gb-list-title">
        <h2 id="gb-list-title">Notes</h2>
        <guestbook-summary :entries="entries"></guestbook-summary>
        <p v-if="!entries.length" class="empty-note">No notes yet. Be the first to sign.</p>
        <guestbook-entry v-for="e in entries" :key="e.id" :entry="e" @remove="remove(e.id)"></guestbook-entry>
        <button v-if="entries.length" type="button" class="link-btn" @click="clear">Clear all notes</button>
      </section>
    </div>`
};

const guestbookApp = Vue.createApp(GuestbookApp);
guestbookApp.component("guestbook-form", GuestbookForm);
guestbookApp.component("guestbook-summary", GuestbookSummary);
guestbookApp.component("guestbook-entry", GuestbookEntry);
guestbookApp.mount("#guestbook-app");
