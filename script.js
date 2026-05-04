const headerButtons = document.querySelectorAll(".header_button");

headerButtons.forEach((button) => {
  button.addEventListener("click", () => {
    headerButtons.forEach((item) => item.classList.remove("is-selected"));
    button.classList.add("is-selected");
  });
});

const members = [
  { name: "Хосе-Рауль Капабланка", about: "Чемпион мира по шахматам" },
  { name: "Эммануил Ласкер", about: "Чемпион мира по шахматам" },
  { name: "Александр Алехин", about: "Чемпион мира по шахматам" },
  { name: "Арон Нимцович", about: "Чемпион мира по шахматам" },
  { name: "Рихард Рети", about: "Чемпион мира по шахматам" },
  { name: "Остап Бендер", about: "Гроссмейстер" },
];

const desktopVisibleMembers = 3;
const membersAutoplayDelay = 4000;
const membersArrowPressDuration = 130;
const membersTransitionDuration = 420;
const membersTabletQuery = window.matchMedia("(max-width: 1200px)");
const membersMobileQuery = window.matchMedia("(max-width: 900px)");
let membersAutoplayId = null;
let membersTrackPosition = 0;
let membersStepSize = 0;
let isMembersAnimating = false;
let previousVisibleMembersCount = 0;

const cardsWrap = document.querySelector(".members-block__cards");
const prevBtn = document.querySelector(".members-block__arrow--prev");
const nextBtn = document.querySelector(".members-block__arrow--next");
const currentCounter = document.querySelector(".members-block__counter-current");
const totalCounter = document.querySelector(".members-block__counter-total");

function createMemberCard(member) {
  return `
    <article class="member-card">
      <img
        class="member-card__photo"
        src="images/fifth.png"
        width="320"
        height="320"
        alt="${member.name}"
      />
      <h3 class="member-card__name">${member.name}</h3>
      <p class="member-card__about">${member.about}</p>
      <button class="member-card__button" type="button">Подробнее</button>
    </article>
  `;
}

function setupMembersTrack() {
  cardsWrap.innerHTML = members.map((member) => createMemberCard(member)).join("");
  updateMembersStepSize();
  setMembersTrackPosition(false);
  updateMembersCounter();
}

function updateMembersStepSize() {
  const firstCard = cardsWrap.querySelector(".member-card");

  if (!firstCard) {
    return;
  }

  const cardsWrapStyles = window.getComputedStyle(cardsWrap);
  const gapValue = cardsWrapStyles.columnGap || cardsWrapStyles.gap || "0";
  const gap = Number.parseFloat(gapValue);

  membersStepSize = firstCard.getBoundingClientRect().width + gap;
}

function getVisibleMembersCount() {
  if (membersMobileQuery.matches) {
    return 1;
  }

  if (membersTabletQuery.matches) {
    return 2;
  }

  return desktopVisibleMembers;
}

function getMaxMembersTrackPosition() {
  return Math.max(0, members.length - getVisibleMembersCount());
}

function updateMembersCounter() {
  const maxTrackPosition = getMaxMembersTrackPosition();
  const visibleMembersCount = getVisibleMembersCount();
  const rightVisibleMember = Math.min(
    members.length,
    membersTrackPosition + visibleMembersCount,
  );
  currentCounter.textContent = String(rightVisibleMember);
  prevBtn.disabled = membersTrackPosition <= 0;
  nextBtn.disabled = maxTrackPosition === 0;
}

function setMembersTrackPosition(animate) {
  const transitionDuration = animate ? `${membersTransitionDuration}ms` : "0ms";
  cardsWrap.style.transition = `transform ${transitionDuration} ease`;
  cardsWrap.style.transform = `translateX(-${membersTrackPosition * membersStepSize}px)`;
}

function pressArrow(button) {
  button.classList.add("members-block__arrow--autoclick");
  window.setTimeout(() => {
    button.classList.remove("members-block__arrow--autoclick");
  }, membersArrowPressDuration);
}

function goToPrevMember() {
  if (isMembersAnimating || membersTrackPosition <= 0) {
    return;
  }

  isMembersAnimating = true;
  membersTrackPosition -= 1;
  updateMembersCounter();
  setMembersTrackPosition(true);
}

function goToNextMember() {
  if (isMembersAnimating) {
    return;
  }

  const maxTrackPosition = getMaxMembersTrackPosition();

  if (maxTrackPosition === 0) {
    return;
  }

  if (membersTrackPosition >= maxTrackPosition) {
    membersTrackPosition = 0;
    updateMembersCounter();
    setMembersTrackPosition(false);
    return;
  }

  isMembersAnimating = true;
  membersTrackPosition += 1;
  updateMembersCounter();
  setMembersTrackPosition(true);
}

function autoplayNextMember() {
  if (nextBtn.disabled) {
    return;
  }

  pressArrow(nextBtn);
  nextBtn.click();
}

function startMembersAutoplay() {
  if (membersAutoplayId !== null) {
    clearInterval(membersAutoplayId);
    membersAutoplayId = null;
  }

  membersAutoplayId = window.setInterval(
    autoplayNextMember,
    membersAutoplayDelay,
  );
}

function syncMembersSlider() {
  const visibleMembersCount = getVisibleMembersCount();

  if (
    previousVisibleMembersCount !== 0 &&
    visibleMembersCount !== previousVisibleMembersCount
  ) {
    membersTrackPosition = 0;
  }

  previousVisibleMembersCount = visibleMembersCount;

  updateMembersStepSize();

  const maxTrackPosition = getMaxMembersTrackPosition();

  if (membersTrackPosition > maxTrackPosition) {
    membersTrackPosition = maxTrackPosition;
  }

  setMembersTrackPosition(false);
  updateMembersCounter();
  startMembersAutoplay();
}

prevBtn.addEventListener("click", () => {
  goToPrevMember();
  startMembersAutoplay();
});

nextBtn.addEventListener("click", () => {
  goToNextMember();
  startMembersAutoplay();
});

cardsWrap.addEventListener("transitionend", (event) => {
  if (event.propertyName !== "transform") {
    return;
  }

  isMembersAnimating = false;
});

window.addEventListener("resize", syncMembersSlider);

totalCounter.textContent = String(members.length);
setupMembersTrack();
startMembersAutoplay();

const stagesTrack = document.querySelector(".stages-block__mobile-track");
const stagesPrevBtn = document.querySelector(".stages-block__arrow--prev");
const stagesNextBtn = document.querySelector(".stages-block__arrow--next");
const stagesDots = Array.from(document.querySelectorAll(".stages-block__dot"));
const stageSlides = Array.from(document.querySelectorAll(".stages-slide"));
const stagesMobileQuery = window.matchMedia("(max-width: 900px)");
const stageTransitionDuration = 420;
let currentStageSlide = 0;
let stageStepSize = 0;

function updateStageStepSize() {
  if (!stagesTrack || stageSlides.length === 0) {
    return;
  }

  const firstSlide = stageSlides[0];
  const stagesTrackStyles = window.getComputedStyle(stagesTrack);
  const gapValue = stagesTrackStyles.columnGap || stagesTrackStyles.gap || "0";
  const gap = Number.parseFloat(gapValue);
  stageStepSize = firstSlide.getBoundingClientRect().width + gap;
}

function setStageTrackPosition(animate) {
  if (!stagesTrack) {
    return;
  }

  const transitionDuration = animate ? `${stageTransitionDuration}ms` : "0ms";
  stagesTrack.style.transition = `transform ${transitionDuration} ease`;
  stagesTrack.style.transform = `translateX(-${currentStageSlide * stageStepSize}px)`;
}

function updateStageControls() {
  if (!stagesPrevBtn || !stagesNextBtn) {
    return;
  }

  const lastSlideIndex = Math.max(0, stageSlides.length - 1);
  stagesPrevBtn.disabled = currentStageSlide <= 0;
  stagesNextBtn.disabled = currentStageSlide >= lastSlideIndex;

  stagesDots.forEach((dot, index) => {
    dot.classList.toggle("is-active", index === currentStageSlide);
  });
}

function goToStageSlide(index, animate) {
  const lastSlideIndex = Math.max(0, stageSlides.length - 1);
  currentStageSlide = Math.max(0, Math.min(index, lastSlideIndex));
  setStageTrackPosition(animate);
  updateStageControls();
}

function syncStagesSlider() {
  updateStageStepSize();

  if (!stagesMobileQuery.matches) {
    currentStageSlide = 0;
    setStageTrackPosition(false);
    return;
  }

  goToStageSlide(currentStageSlide, false);
}

if (stagesTrack && stagesPrevBtn && stagesNextBtn && stageSlides.length > 0) {
  stagesPrevBtn.addEventListener("click", () => {
    goToStageSlide(currentStageSlide - 1, true);
  });

  stagesNextBtn.addEventListener("click", () => {
    goToStageSlide(currentStageSlide + 1, true);
  });

  stagesDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const targetSlide = Number.parseInt(dot.dataset.stageSlide || "", 10);

      if (Number.isNaN(targetSlide)) {
        return;
      }

      goToStageSlide(targetSlide, true);
    });
  });

  syncStagesSlider();
  window.addEventListener("resize", syncStagesSlider);
}
// Готов к логике страницы (бегущая строка, формы и т.д.)
