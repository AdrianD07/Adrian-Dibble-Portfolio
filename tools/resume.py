"""Generate the one-page portfolio résumé from the content below."""
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase.pdfmetrics import registerFont,stringWidth
from reportlab.pdfbase.ttfonts import TTFont
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parent / "Adrian-Dibble-Resume.pdf"

for name, style in [
    ("sans", "DMSans_400Regular"),
    ("bold", "DMSans_700Bold"),
    ("title", "SpaceGrotesk_700Bold"),
]:
    registerFont(TTFont(name, str(HERE / "inputs" / (style + ".ttf"))))

c = Canvas(str(OUTPUT), pagesize=(612, 792), pageCompression=1)
c.setTitle('Adrian Dibble | Cybersecurity Résumé')
c.setAuthor('Adrian Dibble')
c.setSubject('Education, technical skills, projects, and experience')
ink='#101f30'
body='#26384c'
sub='#415368'
teal='#00665c'
lo=41
hi=571
def txt(x,y,s,size=10.4,font='sans',color=body,align='left'):
    w=stringWidth(s,font,size)
    if align=='right': x-=w
    assert x+w <= hi+1,(s,x+w)
    c.setFillColor(HexColor(color));c.setFont(font,size);c.drawString(x,792-y,s)
    return x+w
def rule(y,x=lo,cl='#b9ccd0'):
    c.setStrokeColor(HexColor(cl));c.setLineWidth(.65);c.line(x,792-y,hi,792-y)
def title(s):
    global y
    y+=13
    end=txt(lo,y,s,12.3,'title',teal)
    rule(y-4.1,end+11)
    y+=19
def heading(s,meta=''):
    global y
    right=txt(lo,y,s,11.4,'bold',ink)
    if meta: assert right+4<hi-stringWidth(meta,'sans',10.1)
    txt(hi,y,meta,10.1,'sans',sub,'right')
    y+=15
def detail(s,width=hi-lo-12):
    global y
    lines=[]
    cur=''
    for word in s.split():
        p=(cur+' '+word).strip()
        if stringWidth(p,'sans',10.4)>width:
            lines.append(cur);cur=word
        else:cur=p
    lines.append(cur)
    c.setFillColor(HexColor(teal));c.circle(lo+3,792-y+3.2,1.42,stroke=0,fill=1)
    for l in lines:txt(lo+12,y,l);y+=13.6
    y+=5
def row(label,info):
    global y
    txt(lo,y,label,10.5,'bold',ink)
    txt(lo+108,y,info)
    y+=15
c.setFillColor(HexColor(teal));c.rect(lo,792-32,31,3,stroke=0,fill=1)
txt(lo,64,'Adrian Dibble',31,'title',ink)
txt(lo,84,'Cybersecurity Student',12.6,'bold',teal)
email='adibble@students.apsu.edu'
txt(hi,61,'Clarksville, TN',10.8,'sans',sub,'right')
txt(hi,80,email,11,'bold',teal,'right')
c.linkURL('mailto:'+email,(hi-stringWidth(email,'bold',11),708,hi,722),relative=0,thickness=0)
y=99
title('EDUCATION')
heading('Austin Peay State University','Expected graduation 2030')
txt(lo,y,'Cybersecurity  •  Clarksville, Tennessee');y+=16
title('TECHNICAL SKILLS & CREDENTIALS')
row('Programming','Python, Java, JavaScript')
row('Web development','HTML, CSS, Bootstrap')
row('Certification','CompTIA Tech+  •  March 2026')
row('Training','FERPA training on student education records')
title('PROJECTS')
heading('Login Lens','In progress')
detail('Planning a sign-in log analyzer that flags three failed attempts on one account within five minutes. The project will use Java to create sample data, Python to analyze a CSV file, and Bootstrap for the report.')
heading('Java File I/O Lab  |  CSCI 1011','Fall 2026')
detail('Built a Java console program that appends text to a file and displays all saved entries in order.')
title('SPEAKING & PEER TUTORING')
heading('Student Speaker  |  NICE K12 Cybersecurity Education Conference','December 2025')
detail('Spoke alongside classmates in Nashville about ways to make cybersecurity lessons more engaging and bring more high school students into the field.')
heading('Peer Tutor  |  Kirkwood High School','Clarksville, TN')
detail('Helped classmates debug Python, Java, and JavaScript programs and troubleshoot HTML and CSS.')
title('CAMPUS LEADERSHIP & SERVICE')
heading('Vice President  |  Castle Heights Residence Hall Council','September 2026 – Present')
detail('Created Resident Voice, a Microsoft Forms questionnaire residents can reach by QR code to report concerns or suggest programs. Hosted a Friendsgiving dinner for the hall.')
heading('Presidential Assistant  |  G1Govs','October 2026 – Present')
detail('Help plan events for first-generation students and assisted with the Boba and Bleaching workshop.')
heading('Volunteer  |  Chi Alpha Campus Ministry','September 2026 – Present')
detail('Set up and store sound and lighting equipment for weekly campus gatherings.')
title('WORK EXPERIENCE')
heading('Human Resources Student Assistant  |  Austin Peay State University','Starts January 2027')
detail('Incoming role assisting visitors, scanning and indexing confidential personnel records, and supporting HR projects.')
heading('Dishwasher  |  Sodexo at Austin Peay State University','August 2026 – Present')
detail('Operate a commercial dishwasher and restock serving stations during campus meal service.')
assert y-18.6<763, 'Content exceeds one page. Shorten a section before saving.'
c.showPage()
c.save()
print('Saved', OUTPUT.name)
