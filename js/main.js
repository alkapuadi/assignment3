/*
  File: js/main.js
  Author: Arodi Kapuadi
  Course: CSC 372 - Assignment 3 (Event Handling)
  Description: Adds a "Save Event" feature to the home page (index.html).
               When the page loads, a Save Event button is added to every
               upcoming event card and a Saved Events summary section is
               built at the bottom of the page. Clicking a button toggles
               the event between saved and not saved, highlights the card,
               and updates the summary list live.

               Everything is created with createElement, and visual states
               are managed with classList. No innerHTML or inline handlers.
*/

"use strict";

/* ---------- Class names and button text ---------- */
const SAVED_CARD_CLASS = "event-card--saved";
const SAVED_BUTTON_CLASS = "save-button--saved";
const HIDDEN_CLASS = "is-hidden";

const SAVE_TEXT = "Save Event";
const REMOVE_TEXT = "Remove Event";

/* Elements created in setUpSavedSummary(), used when the list updates */
let savedList;
let emptyMessage;
let savedCount;

/* Wait until the page has loaded, then add the new features */
window.addEventListener("DOMContentLoaded", init);

function init() {
  const cards = document.querySelectorAll(".event-grid .event-card");

  // Only the home page has an event grid, so do nothing on other pages
  if (cards.length === 0) {
    return;
  }

  setUpSavedSummary();

  cards.forEach(addSaveButton);

  updateSavedSummary();
}

/* ---------- Reading event details from a card ---------- */

/* Returns the name, date/time, and location shown on an event card */
function getEventDetails(card) {
  const time = card.querySelector(".event-meta time");
  const metaItems = card.querySelectorAll(".event-meta li");

  return {
    name: card.querySelector("h3").textContent,
    dateText: time.textContent,
    dateTime: time.getAttribute("datetime"),
    location: metaItems[metaItems.length - 1].textContent
  };
}

/* ---------- Save Event buttons ---------- */

/* Creates a Save Event button and adds it to the bottom of the card */
function addSaveButton(card) {
  const details = getEventDetails(card);

  const button = document.createElement("button");
  button.type = "button";
  button.classList.add("button", "save-button");

  // Visible label that switches between "Save Event" and "Remove Event"
  const label = document.createElement("span");
  label.classList.add("save-button__label");
  label.textContent = SAVE_TEXT;

  // Screen-reader-only text so each button names its event
  const hiddenName = document.createElement("span");
  hiddenName.classList.add("visually-hidden");
  hiddenName.textContent = ": " + details.name;

  button.append(label, hiddenName);
  card.querySelector(".event-card__body").append(button);

  button.addEventListener("click", function () {
    toggleSaved(card, button);
  });
}

/* Switches a card between saved and not saved */
function toggleSaved(card, button) {
  const isSaved = card.classList.toggle(SAVED_CARD_CLASS);

  button.classList.toggle(SAVED_BUTTON_CLASS, isSaved);
  button.querySelector(".save-button__label").textContent = isSaved ? REMOVE_TEXT : SAVE_TEXT;

  updateSavedSummary();
}

/* ---------- Saved Events summary ---------- */

/* Builds the empty Saved Events section and adds it to the end of <main> */
function setUpSavedSummary() {
  const section = document.createElement("section");
  section.classList.add("saved-events");
  section.id = "saved-events";
  section.setAttribute("aria-labelledby", "saved-events-heading");

  const heading = document.createElement("h2");
  heading.id = "saved-events-heading";
  heading.textContent = "My Saved Events ";

  savedCount = document.createElement("span");
  savedCount.classList.add("saved-events__count");
  heading.append(savedCount);

  const intro = document.createElement("p");
  intro.classList.add("section-intro");
  intro.textContent = "Events you save above will appear here.";

  // aria-live lets screen readers announce changes to the list
  const liveRegion = document.createElement("div");
  liveRegion.setAttribute("aria-live", "polite");

  emptyMessage = document.createElement("p");
  emptyMessage.classList.add("saved-events__empty");
  emptyMessage.textContent = "You haven't saved any events yet. Click \"Save Event\" on an event to add it to this list.";

  savedList = document.createElement("ul");
  savedList.classList.add("saved-events__list");

  liveRegion.append(emptyMessage, savedList);
  section.append(heading, intro, liveRegion);
  document.querySelector("main").append(section);
}

/* Creates one list item showing an event's name, date and time, and location */
function createSavedItem(details) {
  const item = document.createElement("li");
  item.classList.add("saved-event");

  const name = document.createElement("h3");
  name.classList.add("saved-event__name");
  name.textContent = details.name;

  const when = document.createElement("time");
  when.classList.add("saved-event__when");
  when.setAttribute("datetime", details.dateTime);
  when.textContent = details.dateText;

  const where = document.createElement("p");
  where.classList.add("saved-event__where");
  where.textContent = details.location;

  item.append(name, when, where);
  return item;
}

/* Rebuilds the summary list from the saved cards, in page order */
function updateSavedSummary() {
  const savedCards = document.querySelectorAll("." + SAVED_CARD_CLASS);
  const items = [];

  savedCards.forEach(function (card) {
    items.push(createSavedItem(getEventDetails(card)));
  });

  // replaceChildren removes the old items and adds the new ones
  savedList.replaceChildren(...items);

  const hasSaved = savedCards.length > 0;
  emptyMessage.classList.toggle(HIDDEN_CLASS, hasSaved);
  savedList.classList.toggle(HIDDEN_CLASS, !hasSaved);
  savedCount.textContent = "(" + savedCards.length + ")";
}
