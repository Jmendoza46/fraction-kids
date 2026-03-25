/* lesson.js — Lesson/teaching screen for a topic */
(function() {
  'use strict';

  App.registerScreen('lesson', function(container, topicId) {
    var topic = FractionData.getTopicById(topicId);
    if (!topic) {
      container.innerHTML = '<div class="card text-center mt-24"><p>Topic not found.</p><a href="#/topics" class="btn btn-primary mt-12">Back to Topics</a></div>';
      return;
    }

    var html = '<div class="animate-in">';
    html += '<a href="#/topics" class="btn btn-outline btn-sm mb-12">← Back to Topics</a>';
    html += '<div class="screen-title" style="color:' + topic.color + ';">' + topic.icon + ' ' + topic.name + '</div>';

    html += '<div class="lesson-content">';

    topic.lessonItems.forEach(function(item) {
      html += '<div class="lesson-section">';
      html += '<div class="lesson-heading">' + item.heading + '</div>';
      html += '<div class="lesson-text">' + item.text + '</div>';

      if (item.example) {
        html += '<div class="lesson-example">';
        html += '<div class="lesson-example-title">Example</div>';
        html += '<div>' + item.example + '</div>';
        html += '</div>';
      }

      if (item.visual) {
        html += FractionData.fractionBarHTML(item.visual.numerator, item.visual.denominator);
      }

      if (item.visual2) {
        html += FractionData.fractionBarHTML(item.visual2.numerator, item.visual2.denominator, true);
      }

      if (item.tip) {
        html += '<div class="lesson-tip">💡 <b>Tip:</b> ' + item.tip + '</div>';
      }

      html += '</div>';
    });

    html += '</div>';

    // Practice button
    html += '<div class="mt-24" style="padding-bottom:16px;">';
    html += '<a href="#/practice/' + topicId + '" class="btn btn-primary btn-full btn-lg">Practice This Topic! →</a>';
    html += '</div>';

    html += '</div>';
    container.innerHTML = html;

    // Mark concept as learned
    State.markConceptLearned(topicId);
  });
})();
