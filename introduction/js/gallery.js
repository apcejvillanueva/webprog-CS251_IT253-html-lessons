const photos = [
  { src: "images/image1.webp", alt: "Personal photo 1" },
  { src: "images/image2.webp", alt: "Personal photo 2" },
  { src: "images/image3.webp", alt: "Personal photo 3" }
];

const PhotoCard = {
  props: ["photo", "index"],
  emits: ["open"],
  template: `
    <button type="button" class="photo-card" :aria-label="'Open picture ' + (index + 1)" @click="$emit('open')">
      <img :src="photo.src" :alt="photo.alt" loading="lazy">
    </button>`
};

const PhotoLightbox = {
  props: ["photo", "index", "total"],
  emits: ["close", "step"],
  data() {
    return { previous: null };
  },
  mounted() {
    this.previous = document.activeElement;
    this.$refs.closeBtn.focus();
  },
  beforeUnmount() {
    if (this.previous && this.previous.focus) this.previous.focus();
  },
  template: `
    <div class="lightbox" role="dialog" aria-modal="true" aria-label="Enlarged picture" @click.self="$emit('close')">
      <button type="button" class="lb-btn lb-close" ref="closeBtn" aria-label="Close picture" @click="$emit('close')">&times;</button>
      <button type="button" class="lb-btn lb-prev" aria-label="Previous picture" @click="$emit('step', -1)">&lsaquo;</button>
      <figure>
        <img :src="photo.src" :alt="photo.alt">
        <figcaption>{{ index + 1 }} / {{ total }}</figcaption>
      </figure>
      <button type="button" class="lb-btn lb-next" aria-label="Next picture" @click="$emit('step', 1)">&rsaquo;</button>
    </div>`
};

const PhotoGallery = {
  data() {
    return { photos, active: null };
  },
  computed: {
    current() {
      return this.active === null ? null : this.photos[this.active];
    }
  },
  methods: {
    open(i) {
      this.active = i;
    },
    close() {
      this.active = null;
    },
    step(direction) {
      const count = this.photos.length;
      this.active = (this.active + direction + count) % count;
    },
    onKey(e) {
      if (this.active === null) return;
      if (e.key === "Escape") this.close();
      if (e.key === "ArrowRight") this.step(1);
      if (e.key === "ArrowLeft") this.step(-1);
    }
  },
  mounted() {
    document.addEventListener("keydown", this.onKey);
  },
  beforeUnmount() {
    document.removeEventListener("keydown", this.onKey);
  },
  template: `
    <div>
      <div class="gallery">
        <photo-card v-for="(p, i) in photos" :key="p.src" :photo="p" :index="i" @open="open(i)"></photo-card>
      </div>
      <photo-lightbox
        v-if="current"
        :photo="current"
        :index="active"
        :total="photos.length"
        @close="close"
        @step="step"
      ></photo-lightbox>
    </div>`
};

const galleryApp = Vue.createApp(PhotoGallery);
galleryApp.component("photo-card", PhotoCard);
galleryApp.component("photo-lightbox", PhotoLightbox);
galleryApp.mount("#gallery-app");
