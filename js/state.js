/* state.js — Immutable localStorage state management */
var State = (function() {
  'use strict';

  var STORAGE_KEY = 'fraction_hero_state';

  var TOPIC_IDS = [
    'fractions-intro',
    'types-of-fractions',
    'equivalent-fractions',
    'simplifying',
    'comparing',
    'ordering',
    'gcf',
    'lcm-lcd',
    'add-subtract',
    'multiply',
    'divide',
    'mixed-numbers'
  ];

  function buildDefaultTopicProgress() {
    var progress = {};
    TOPIC_IDS.forEach(function(id) {
      progress[id] = { completed: 0, correct: 0, total: 0, stars: 0 };
    });
    return progress;
  }

  var DEFAULT_STATE = {
    stars: 0,
    streak: { current: 0, lastDate: null, best: 0 },
    topicProgress: buildDefaultTopicProgress(),
    sessionResult: null,
    learnedConcepts: []
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) { return deepClone(DEFAULT_STATE); }
      var parsed = JSON.parse(raw);
      // Merge with defaults so new fields are always present
      var state = deepClone(DEFAULT_STATE);
      if (parsed.stars !== undefined) { state.stars = parsed.stars; }
      if (parsed.streak) {
        state.streak = Object.assign({}, state.streak, parsed.streak);
      }
      if (parsed.topicProgress) {
        TOPIC_IDS.forEach(function(id) {
          if (parsed.topicProgress[id]) {
            state.topicProgress[id] = Object.assign(
              {},
              state.topicProgress[id],
              parsed.topicProgress[id]
            );
          }
        });
      }
      if (parsed.sessionResult) {
        state.sessionResult = parsed.sessionResult;
      }
      if (parsed.learnedConcepts) {
        state.learnedConcepts = parsed.learnedConcepts.slice();
      }
      return state;
    } catch (e) {
      return deepClone(DEFAULT_STATE);
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Storage full or unavailable — silently continue
    }
  }

  function get() {
    return load();
  }

  function update(fn) {
    var current = load();
    var next = fn(current);
    save(next);
    refreshTopbar(next);
    return next;
  }

  function updateTopicProgress(topicId, correct, total, starsEarned) {
    return update(function(state) {
      var newState = deepClone(state);
      var tp = newState.topicProgress[topicId];
      if (!tp) { return newState; }
      var newTp = Object.assign({}, tp, {
        completed: tp.completed + 1,
        correct: tp.correct + correct,
        total: tp.total + total,
        stars: tp.stars + starsEarned
      });
      newState.topicProgress[topicId] = newTp;
      newState.stars = newState.stars + starsEarned;
      return newState;
    });
  }

  function updateStreak() {
    return update(function(state) {
      var newState = deepClone(state);
      var today = new Date().toISOString().slice(0, 10);
      var streak = newState.streak;

      if (streak.lastDate === today) {
        return newState; // Already counted today
      }

      var yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      var newCurrent;
      if (streak.lastDate === yesterday) {
        newCurrent = streak.current + 1;
      } else {
        newCurrent = 1;
      }

      newState.streak = {
        current: newCurrent,
        lastDate: today,
        best: Math.max(streak.best, newCurrent)
      };
      return newState;
    });
  }

  function setSessionResult(result) {
    return update(function(state) {
      var newState = deepClone(state);
      newState.sessionResult = result;
      return newState;
    });
  }

  function getSessionResult() {
    return load().sessionResult;
  }

  function markConceptLearned(topicId) {
    return update(function(state) {
      var newState = deepClone(state);
      if (newState.learnedConcepts.indexOf(topicId) === -1) {
        newState.learnedConcepts = newState.learnedConcepts.concat([topicId]);
      }
      return newState;
    });
  }

  function getTotalStars() {
    return load().stars;
  }

  function getStreak() {
    var state = load();
    var today = new Date().toISOString().slice(0, 10);
    var yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    var s = state.streak;
    if (s.lastDate === today || s.lastDate === yesterday) {
      return s.current;
    }
    return 0;
  }

  function getTopicsMastered() {
    var state = load();
    var count = 0;
    TOPIC_IDS.forEach(function(id) {
      var tp = state.topicProgress[id];
      if (tp && tp.total > 0 && (tp.correct / tp.total) >= 0.8 && tp.completed >= 1) {
        count++;
      }
    });
    return count;
  }

  function getWeakTopics() {
    var state = load();
    var weak = [];
    TOPIC_IDS.forEach(function(id) {
      var tp = state.topicProgress[id];
      if (tp && tp.total > 0 && (tp.correct / tp.total) < 0.6) {
        weak.push(id);
      }
    });
    return weak;
  }

  function refreshTopbar(state) {
    if (!state) { state = load(); }
    var streakEl = document.getElementById('streak-count');
    var starsEl = document.getElementById('stars-count');
    if (streakEl) { streakEl.textContent = getStreak(); }
    if (starsEl) { starsEl.textContent = state.stars; }
  }

  return {
    TOPIC_IDS: TOPIC_IDS,
    get: get,
    update: update,
    updateTopicProgress: updateTopicProgress,
    updateStreak: updateStreak,
    setSessionResult: setSessionResult,
    getSessionResult: getSessionResult,
    markConceptLearned: markConceptLearned,
    getTotalStars: getTotalStars,
    getStreak: getStreak,
    getTopicsMastered: getTopicsMastered,
    getWeakTopics: getWeakTopics,
    refreshTopbar: refreshTopbar
  };
})();
