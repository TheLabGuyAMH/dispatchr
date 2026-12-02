// Questions screen: title only for now (questions come in a later piece).
window.QuestionsScreen = {
  render: function (work) {
    var h1 = document.createElement("h1");
    h1.className = "page-title";
    h1.textContent = "Questions";
    work.appendChild(h1);
  },
};
