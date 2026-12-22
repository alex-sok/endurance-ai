// Endurance AI Labs | Delivered loads and the invoice register | Fictional USD
// Paste this entire file into the Advanced Editor of a blank Power Query.
// The only inputs are the local examples below. No data leaves the workbook.
// https://endurancelabs.ai/guides/unbilled-loads#excel
let
    Signed611 = false,
    Loads = #table(
        type table [Load=text, Account=text, Delivered=logical, BillDate=nullable date,
            Signed=logical, Base=number, Fee=number, ReceiptMatches=logical, SplitAllowed=logical],
        {
            {"608","AC01",true,null,true,2400,200,false,true},
            {"609","AC02",true,null,true,1800,0,false,false},
            {"610","AC03",true,null,true,2100,150,false,false},
            {"611","AC04",true,null,Signed611,1950,0,false,false}
        }),
    Register = #table(type table [Load=text, Account=text, Invoice=text], {{"609","AC02","INV-900"}}),
    OpenLoads = Table.SelectRows(Loads, each [Delivered] and [BillDate] = null),
    Keys = {"Load","Account"},
    Matched = Table.NestedJoin(OpenLoads, Keys, Register, Keys, "Invoices", JoinKind.LeftOuter),
    Counts = Table.AddColumn(Matched, "InvoiceMatches", each Table.RowCount([Invoices]), Int64.Type),
    Decision = Table.AddColumn(Counts, "Decision", each
        if [InvoiceMatches] > 0 then "Reconcile invoice"
        else if not [Signed] then "Hold for signature"
        else if [Fee] = 0 or [ReceiptMatches] then "Review full draft"
        else if [SplitAllowed] then "Review base only"
        else "Hold for receipt", type text),
    WithAmount = Table.AddColumn(Decision, "ReviewUSD", each
        if [Decision] = "Review full draft" then Number.Round([Base] + [Fee], 2, RoundingMode.AwayFromZero)
        else if [Decision] = "Review base only" then [Base] else null, type nullable number),
    Result = Table.SelectColumns(WithAmount, {"Load","Account","InvoiceMatches","Decision","ReviewUSD"})
in
    Result
