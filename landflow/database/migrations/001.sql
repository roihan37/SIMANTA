CREATE TABLE IF NOT EXISTS work_event(
 parcel int not null, at_time timestamptz not null,
 hak text not null, su text, nib text, kel text not null, kec text not null,
 kw int not null check(kw between 4 and 6), team text not null, pic text not null,
 stage text not null, note text not null default '', due timestamptz,
 primary key(parcel,at_time)
);
CREATE INDEX IF NOT EXISTS event_time ON work_event(at_time);
