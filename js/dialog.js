export function askText(title, defaultValue = "") {
  const dialog = document.createElement("dialog");
  dialog.className = "popup";
  dialog.innerHTML = `
    <form method="dialog">
      <label for="popupInput"></label>
      <input id="popupInput" type="text" autocomplete="off">
      <div class="popup-actions">
        <button type="button" value="cancel">Cancel</button>
        <button type="submit" value="ok">Save</button>
      </div>
    </form>
  `;

  dialog.querySelector("label").textContent = title;
  const input = dialog.querySelector("input");
  input.value = defaultValue;
  document.body.append(dialog);

  dialog.querySelector('[value="cancel"]').addEventListener("click", () => {
    dialog.close("cancel");
  });

  return new Promise((resolve) => {
    dialog.addEventListener("close", () => {
      const value = dialog.returnValue === "ok" ? input.value : null;
      dialog.remove();
      resolve(value);
    });

    dialog.showModal();
    input.focus();
    input.select();
  });
}

export function showAlert(message) {
  let dialog = document.createElement("dialog")
  dialog.className = "popup"
  dialog.innerHTML = `
    <form method="dialog">
      <p></p>
      <div class="popup-actions">
        <button value="ok">OK</button>
      </div>
    </form>`
  dialog.querySelector("p").textContent = message
  document.body.append(dialog)
  dialog.addEventListener("close", () => dialog.remove())
  dialog.showModal()
}
