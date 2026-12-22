// Endurance AI Labs | Commission reconciliation | Fictional USD
// Paste this entire file into the Advanced Editor of a blank Power Query.
// Each draft row is the full entitlement. Each closed row is a signed payment.
// https://endurancelabs.ai/guides/freight-commission-audit#excel
let
    Margin702 = 2400,
    Paid = #table(type table [Week=text,Load=text,Broker=text,Deal=text,Amount=number], {
        {"W1","702","BR02","B",480},
        {"W1","703","BR03","C",560},
        {"W2","703","BR03","C",40}
    }),
    Draft = #table(type table [Load=text,Broker=text,Deal=text,Margin=number,Share=number,Adjustment=number], {
        {"701","BR01","A",8000,0.15,-50},
        {"702","BR02","B",Margin702,0.20,0},
        {"703","BR03","C",3250,0.20,0},
        {"704","BR01","A",2000,0.15,0},
        {"704","BR02","B",2000,0.20,0}
    }),
    Keys = {"Load","Broker","Deal"},
    History = Table.Group(Paid, Keys, {{"NetPaid", each List.Sum([Amount]), type number}}),
    GroupedDraft = Table.Group(Draft, Keys, {{"Rows", each Table.RowCount(_), Int64.Type}}),
    Checked = if List.Max(GroupedDraft[Rows]) > 1 then error "Resolve repeated draft keys first" else Draft,
    Joined = Table.NestedJoin(Checked, Keys, History, Keys, "Prior", JoinKind.LeftOuter),
    Calculated = Table.AddColumn(Joined,"Due",each Number.Round([Margin]*[Share]+[Adjustment],2,RoundingMode.AwayFromZero),type number),
    Applied = Table.AddColumn(Calculated,"PaidUSD",each if Table.IsEmpty([Prior]) then 0 else [Prior]{0}[NetPaid],type number),
    Balance = Table.AddColumn(Applied,"DifferenceUSD",each Number.Round([Due]-[PaidUSD],2,RoundingMode.AwayFromZero),type number),
    Status = Table.AddColumn(Balance,"Decision",each if Table.IsEmpty([Prior]) then "Verify new share"
        else if [DifferenceUSD] = 0 then "Hold possible repeat" else "Review adjustment",type text),
    Result = Table.SelectColumns(Status,{"Load","Broker","Deal","Due","PaidUSD","DifferenceUSD","Decision"})
in
    Result
