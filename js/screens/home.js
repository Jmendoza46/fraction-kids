/* home.js — Home screen */
(function() {
  'use strict';

  App.registerScreen('home', function(container) {
    var state = State.get();
    var streak = State.getStreak();
    var totalStars = state.stars;
    var mastered = State.getTopicsMastered();

    // Pick daily challenge topic (deterministic by date)
    var today = new Date();
    var seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    var challengeIndex = seed % FractionData.TOPICS.length;
    var challengeTopic = FractionData.TOPICS[challengeIndex];

    var html = '<div class="animate-in">';

    // Daily Challenge Card
    html += '<div class="challenge-card" onclick="window.location.hash=\'#/practice/' + challengeTopic.id + '\'">';
    html += '<div class="challenge-label">Daily Challenge</div>';
    html += '<div class="challenge-topic">' + challengeTopic.icon + ' ' + challengeTopic.name + '</div>';
    html += '<div class="challenge-desc">Practice today\'s topic and keep your streak going!</div>';
    html += '</div>';

    // Stats Row
    html += '<div class="stats-row">';
    html += '<div class="stat-box"><div class="stat-value">' + streak + '</div><div class="stat-label">Day Streak</div></div>';
    html += '<div class="stat-box"><div class="stat-value">' + totalStars + '</div><div class="stat-label">Stars</div></div>';
    html += '<div class="stat-box"><div class="stat-value">' + mastered + '/12</div><div class="stat-label">Mastered</div></div>';
    html += '</div>';

    // Quick Actions
    html += '<div class="btn-group" style="flex-direction:column;">';
    html += '<a href="#/topics" class="btn btn-primary btn-full btn-lg">📐 Learn Topics</a>';
    html += '<a href="#/test" class="btn btn-amber btn-full btn-lg">📝 Take a Test</a>';
    html += '</div>';

    // Recent weak topics
    var weakTopics = State.getWeakTopics();
    if (weakTopics.length > 0) {
      html += '<div class="mt-16">';
      html += '<div class="section-title">Needs Practice</div>';
      weakTopics.slice(0, 3).forEach(function(wid) {
        var t = FractionData.getTopicById(wid);
        if (t) {
          html += '<div class="weak-area" onclick="window.location.hash=\'#/practice/' + wid + '\'" style="cursor:pointer;">';
          html += '<div class="weak-area-label">Keep practicing</div>';
          html += '<div class="font-bold">' + t.icon + ' ' + t.name + '</div>';
          html += '</div>';
        }
      });
      html += '</div>';
    }

    // Motivational message
    html += '<div class="card text-center mt-16" style="border-left:4px solid var(--amber);">';
    if (mastered === 12) {
      html += '<div style="font-size:2rem;">🏆</div>';
      html += '<div class="font-bold">Fraction Master!</div>';
      html += '<div class="text-sm text-secondary">You\'ve mastered all 12 topics!</div>';
    } else if (totalStars >= 50) {
      html += '<div style="font-size:2rem;">🌟</div>';
      html += '<div class="font-bold">Star Collector!</div>';
      html += '<div class="text-sm text-secondary">Keep going — you\'re doing amazing!</div>';
    } else if (streak >= 3) {
      html += '<div style="font-size:2rem;">🔥</div>';
      html += '<div class="font-bold">' + streak + ' Day Streak!</div>';
      html += '<div class="text-sm text-secondary">You\'re on fire! Don\'t break the chain!</div>';
    } else {
      html += '<div style="font-size:2rem;">💪</div>';
      html += '<div class="font-bold">Let\'s Learn Fractions!</div>';
      html += '<div class="text-sm text-secondary">Start with a topic or take on the daily challenge!</div>';
    }
    html += '</div>';

    html += '</div>';
    container.innerHTML = html;
  });
})();
