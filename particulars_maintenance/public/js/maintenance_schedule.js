// frappe.ui.form.on("Maintenance Schedule Detail", {
//   custom_checklist(frm, cdt, cdn) {
//     const row = locals[cdt][cdn];

//     const dialog = new frappe.ui.Dialog({
//       title: __("Checklist"),
//       size: "large",
//       fields: [
//         {
//           fieldname: "checklist_table",
//           fieldtype: "Table",
//           label: __("Checklist"),
//           in_place_edit: 1,
//           fields: [
//             {
//               fieldtype: "Data",
//               fieldname: "particulars",
//               label: __("Particulars"),
//               in_list_view: 1,
//               reqd: 1
//             },
//             {
//               fieldtype: "Data",
//               fieldname: "checklist",
//               label: __("Checklist"),
//               in_list_view: 1
//             }
//           ]
//         }
//       ],
//       primary_action_label: __("Save"),
//       primary_action(values) {
//         frappe.call({
//           method: "particulars_maintenance.api.maintenance_schedule.save_checklist",
//           args: {
//             schedule: frm.doc.name,
//             schedule_detail_row: row.name,
//             checklist: values.checklist_table
//           },
//           callback() {
//             frappe.show_alert({
//               message: __("Checklist saved successfully"),
//               indicator: "green"
//             });
//             dialog.hide();
//           }
//         });
//       }
//     });

//     // Load existing checklist rows
//     frappe.call({
//       method: "particulars_maintenance.api.maintenance_schedule.get_checklist",
//       args: {
//         schedule_detail_row: row.name
//       },
//       callback(r) {
//         if (r.message) {
//           dialog.set_value("checklist_table", r.message);
//         }
//       }
//     });

//     dialog.show();
//   }
// });

frappe.ui.form.on("Maintenance Schedule Detail", {
  before_insert(frm, cdt, cdn) {
    const row = locals[cdt][cdn];
    if (!row.custom_row_uid) {
      row.custom_row_uid = frappe.utils.get_random(12);
    }
  },

  custom_checklist(frm, cdt, cdn) {
    const row = locals[cdt][cdn];

    if (!row.custom_row_uid) {
      frappe.throw(
        __("Row UID missing. Please delete and re-add this schedule row.")
      );
    }

    open_checklist_dialog(frm, row.custom_row_uid);
  }
});


function open_checklist_dialog(frm, row_uid) {
  const dialog = new frappe.ui.Dialog({
    title: "Checklist",
    size: "large",
    fields: [
      {
        fieldtype: "Table",
        fieldname: "checklist",
        label: "Checklist",
        in_place_edit: 1,
        fields: [
          {
            fieldtype: "Data",
            fieldname: "particulars",
            label: "Particulars",
            in_list_view: 1,
            reqd: 1
          },
          {
            fieldtype: "Data",
            fieldname: "checklist",
            label: "Checklist",
            in_list_view: 1
          }
        ]
      }
    ],
    primary_action_label: "Save",
    primary_action() {
      // Remove old rows for this schedule row
      frm.doc.custom_schedule_detail_checklist =
        (frm.doc.custom_schedule_detail_checklist || []).filter(
          r => r.schedule_row_uid !== row_uid
        );

      const rows = dialog.get_value("checklist") || [];

      rows.forEach(r => {
        frm.add_child("custom_schedule_detail_checklist", {
          schedule_row_uid: row_uid,
          particulars: r.particulars,
          checklist: r.checklist
        });
      });

      frm.refresh_field("custom_schedule_detail_checklist");
      dialog.hide();
    }
  });

  // 🔹 Load existing rows (FROM THE SAME TABLE WE SAVE INTO)
  const existing = (frm.doc.custom_schedule_detail_checklist || [])
    .filter(r => r.schedule_row_uid === row_uid)
    .map(r => ({
      particulars: r.particulars,
      checklist: r.checklist
    }));

  dialog.show();

  // 🔹 Populate dialog grid AFTER show()
  const grid = dialog.fields_dict.checklist.grid;

  grid.df.data = [];
  grid.refresh();

  existing.forEach(row => {
    const grid_row = grid.add_new_row();
    grid_row.doc.particulars = row.particulars;
    grid_row.doc.checklist = row.checklist;
  });

  grid.refresh();
}
