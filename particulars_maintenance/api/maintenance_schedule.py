# import frappe


# @frappe.whitelist()
# def get_checklist(schedule_detail_row):
#     return frappe.get_all(
#         "Maintenance Schedule Checklist",
#         filters={
#             "schedule_detail_row_id": schedule_detail_row
#         },
#         fields=[
#             "particulars",
#             "checklist"
#         ],
#         order_by="creation"
#     )


# @frappe.whitelist()
# def save_checklist(schedule, schedule_detail_row, checklist):
#     checklist = frappe.parse_json(checklist)

#     # Remove existing rows for this schedule detail row
#     frappe.db.delete(
#         "Maintenance Schedule Checklist",
#         {"schedule_detail_row_id": schedule_detail_row}
#     )

#     # Insert new rows
#     for row in checklist:
#         doc = frappe.new_doc("Maintenance Schedule Checklist")
#         doc.parent1 = schedule
#         doc.parenttype1 = "Maintenance Schedule"
#         doc.parentfield1 = "custom_checklists"  # logical placeholder
#         doc.schedule_detail_row_id = schedule_detail_row
#         doc.particulars = row.get("particulars")
#         doc.checklist = row.get("checklist")
#         doc.insert(ignore_permissions=True)


import frappe

@frappe.whitelist()
def get_schedule_checklist(schedule_name, row_uid):
    return frappe.get_all(
        "Schedule Detail Checklist",
        filters={
            "parent": schedule_name,
            "parenttype": "Maintenance Schedule",
            "schedule_row_uid": row_uid
        },
        fields=["particulars", "checklist"],
        order_by="idx"
    )
