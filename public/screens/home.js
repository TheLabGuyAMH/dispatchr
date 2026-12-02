// Home screen: title only for now (the map comes in a later piece).
window.HomeScreen = {
  render: function (work) {
    var h1 = document.createElement("h1");
    h1.className = "page-title";
    h1.textContent = "Home";
    work.appendChild(h1);
  },
};
