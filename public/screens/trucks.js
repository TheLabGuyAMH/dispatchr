// Trucks screen: title only for now (trucks come in a later piece).
window.TrucksScreen = {
  render: function (work) {
    var h1 = document.createElement("h1");
    h1.className = "page-title";
    h1.textContent = "Today's trucks";
    work.appendChild(h1);
  },
};
